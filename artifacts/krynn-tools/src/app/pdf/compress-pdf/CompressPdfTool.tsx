import { useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import {
  setWorkflowHandoff,
  consumeWorkflowHandoff,
  blobToFile,
} from "@/lib/workflow-handoff";
import {
  UploadSimple,
  DownloadSimple,
  ArrowCounterClockwise,
  FilePdf,
  FileZip,
  ArrowRight,
  X,
} from "@phosphor-icons/react";

type Mode = "safe" | "balanced" | "compact";

interface PdfQueueItem {
  id: string;
  file: File;
  pageCount: number | null;
  status: "ready" | "done" | "error";
  error?: string;
  result?: {
    blob: Blob;
    originalSize: number;
    compressedSize: number;
    alreadyOptimal: boolean;
    pages: number;
  };
}

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "Lossless clean", values: { mode: "safe", stripMetadata: true } },
  { label: "Email balanced", values: { mode: "balanced", stripMetadata: true } },
  { label: "Smallest copy", values: { mode: "compact", stripMetadata: true } },
];

const MODE_OPTIONS: Record<Mode, { label: string; desc: string; scale: number }> = {
  safe: {
    label: "Preserve dimensions",
    desc: "Re-encodes object streams and cleans unused objects with zero page scaling.",
    scale: 1,
  },
  balanced: {
    label: "Balanced (85%)",
    desc: "Optimizes structure and scales page dimensions down slightly to trim size.",
    scale: 0.85,
  },
  compact: {
    label: "Compact (70%)",
    desc: "Aggressive page scaling plus full object stream packing and metadata removal.",
    scale: 0.7,
  },
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CompressPdfTool() {
  const { addHistoryEntry } = useWorkspace();
  const [, setLocation] = useLocation();
  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [mode, setMode] = useState<Mode>("safe");
  const [stripMetadata, setStripMetadata] = useState(true);
  const [outputName, setOutputName] = useState("");
  const [loading, setLoading] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);
  const [error, setError] = useState("");

  const enqueueFiles = useCallback(async (files: File[]) => {
    const valid = files.filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (valid.length === 0) {
      setError("Please upload one or more valid PDF files.");
      return;
    }
    setError("");
    const next: PdfQueueItem[] = await Promise.all(
      valid.map(async (f) => {
        let pageCount: number | null = null;
        try {
          const bytes = await f.arrayBuffer();
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          pageCount = doc.getPageCount();
        } catch {
          pageCount = null;
        }
        return {
          id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2, 7)}`,
          file: f,
          pageCount,
          status: "ready",
        };
      })
    );
    setItems((prev) => {
      const merged = [...prev, ...next];
      if (merged.length === 1) {
        setOutputName(`${merged[0].file.name.replace(/\.pdf$/i, "")}-compressed.pdf`);
      }
      return merged;
    });
  }, []);

  useEffect(() => {
    const payload = consumeWorkflowHandoff("pdf/compress-pdf");
    if (payload) {
      enqueueFiles([payload.file]);
      setHandoffNotice(`Loaded "${payload.file.name}" from ${payload.sourceTool}.`);
    }
  }, [enqueueFiles]);

  const handleFileList = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      enqueueFiles(Array.from(fileList));
    },
    [enqueueFiles]
  );

  const applyPreset = (values: Record<string, unknown>) => {
    if (values.mode === "safe" || values.mode === "balanced" || values.mode === "compact") {
      setMode(values.mode);
    }
    if (typeof values.stripMetadata === "boolean") {
      setStripMetadata(values.stripMetadata);
    }
    setItems((prev) => prev.map((item) => ({ ...item, status: "ready", result: undefined })));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const clearAll = () => {
    setItems([]);
    setOutputName("");
    setError("");
  };

  const compressAll = useCallback(async () => {
    if (items.length === 0) return;
    setLoading(true);
    setError("");
    let totalBefore = 0;
    let totalAfter = 0;
    let doneCount = 0;
    const { scale } = MODE_OPTIONS[mode];

    const updated: PdfQueueItem[] = [];
    for (const item of items) {
      try {
        const arrayBuffer = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const outDoc = await PDFDocument.create();
        const pageIndices = srcDoc.getPageIndices();
        const copiedPages = await outDoc.copyPages(srcDoc, pageIndices);
        copiedPages.forEach((page) => outDoc.addPage(page));

        if (stripMetadata) {
          outDoc.setTitle("");
          outDoc.setAuthor("");
          outDoc.setSubject("");
          outDoc.setKeywords([]);
          outDoc.setProducer("");
          outDoc.setCreator("");
        }

        if (scale < 1) {
          for (const page of outDoc.getPages()) {
            const { width, height } = page.getSize();
            page.setSize(width * scale, height * scale);
            page.scaleContent(scale, scale);
          }
        }

        const compressedBytes = await outDoc.save({
          useObjectStreams: true,
          addDefaultPage: false,
        });
        const candidateBlob = new Blob([new Uint8Array(compressedBytes)], {
          type: "application/pdf",
        });
        const alreadyOptimal = candidateBlob.size >= item.file.size;
        const finalBlob = alreadyOptimal
          ? new Blob([arrayBuffer], { type: "application/pdf" })
          : candidateBlob;
        const pages = outDoc.getPageCount();

        totalBefore += item.file.size;
        totalAfter += finalBlob.size;
        doneCount++;

        updated.push({
          ...item,
          status: "done",
          error: undefined,
          result: {
            blob: finalBlob,
            originalSize: item.file.size,
            compressedSize: finalBlob.size,
            alreadyOptimal,
            pages,
          },
        });
      } catch {
        updated.push({
          ...item,
          status: "error",
          error: "Could not process (corrupted or strongly encrypted)",
        });
      }
    }

    setItems(updated);
    setLoading(false);

    if (doneCount > 0 && totalBefore > 0) {
      const pct =
        totalAfter >= totalBefore
          ? "already optimal"
          : `${Math.round(((totalBefore - totalAfter) / totalBefore) * 100)}% smaller`;
      addHistoryEntry(
        "pdf",
        "compress-pdf",
        `${doneCount} ${doneCount === 1 ? "PDF" : "PDFs"} (${formatSize(totalBefore)} → ${formatSize(totalAfter)}, ${pct})`
      );
    }
  }, [items, mode, stripMetadata, addHistoryEntry]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && items.length > 0 && !loading) {
        e.preventDefault();
        compressAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, loading, compressAll]);

  const getDownloadName = (item: PdfQueueItem, forceCustom: boolean) => {
    if (forceCustom && outputName.trim()) {
      return outputName.trim().replace(/(\.pdf)?$/i, ".pdf");
    }
    return `${item.file.name.replace(/\.pdf$/i, "")}-compressed.pdf`;
  };

  const downloadOne = (item: PdfQueueItem, forceCustom = false) => {
    if (!item.result) return;
    const url = URL.createObjectURL(item.result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getDownloadName(item, forceCustom);
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZip = async () => {
    const done = items.filter((x) => x.result);
    if (done.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const item of done) {
        if (!item.result) continue;
        const base = item.file.name.replace(/\.pdf$/i, "");
        let name = `${base}-compressed.pdf`;
        let counter = 2;
        while (usedNames.has(name)) {
          name = `${base}-compressed-${counter}.pdf`;
          counter++;
        }
        usedNames.add(name);
        zip.file(name, item.result.blob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "krynn-compressed-pdfs.zip";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  const sendToMerge = (item: PdfQueueItem) => {
    const blob = item.result?.blob ?? item.file;
    const filename = item.result ? getDownloadName(item, items.length === 1) : item.file.name;
    setWorkflowHandoff(
      "pdf/merge-pdf",
      blobToFile(blob, filename, "application/pdf"),
      "Compress PDF"
    );
    setLocation("/pdf/merge-pdf");
  };

  const completedItems = items.filter((x) => x.result);
  const singleDone = items.length === 1 && items[0].result ? items[0] : null;
  const totalOrig = completedItems.reduce((s, x) => s + (x.result?.originalSize ?? 0), 0);
  const totalComp = completedItems.reduce((s, x) => s + (x.result?.compressedSize ?? 0), 0);
  const totalPct =
    totalOrig > 0 ? Math.max(0, Math.round(((totalOrig - totalComp) / totalOrig) * 100)) : 0;

  return (
    <div className="space-y-6">
      <ToolPresetBar
        categorySlug="pdf"
        toolSlug="compress-pdf"
        currentValues={{ mode, stripMetadata }}
        onApply={applyPreset}
        builtInPresets={BUILT_IN_PRESETS}
      />

      {handoffNotice && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/5 px-3.5 py-2.5 text-xs text-[var(--color-foreground)]">
          <span>{handoffNotice}</span>
          <button
            type="button"
            onClick={() => setHandoffNotice(null)}
            className="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropActive(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropActive(false);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropActive(false);
          handleFileList(e.dataTransfer.files);
        }}
        className={`drop-zone ${dropActive ? "active" : ""}`}
      >
        <input
          type="file"
          accept=".pdf"
          multiple
          onChange={(e) => handleFileList(e.target.files)}
          className="hidden"
          id="compress-pdf-upload"
        />
        <label htmlFor="compress-pdf-upload" className="cursor-pointer block">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]">
              <UploadSimple size={22} />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[var(--color-foreground)]">
                Drop one or more PDF files to optimize
              </p>
              <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
                or click to select multiple PDFs for batch ZIP export
              </p>
            </div>
            <p className="font-mono text-[11px] text-[var(--color-muted-foreground)]">
              PDF · BATCH SUPPORTED · 100% LOCAL
            </p>
          </div>
        </label>
      </div>

      {items.length > 0 && (
        <div className="space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
              Optimization level
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(Object.keys(MODE_OPTIONS) as Mode[]).map((key) => {
                const active = mode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setMode(key);
                      setItems((prev) =>
                        prev.map((item) => ({ ...item, status: "ready", result: undefined }))
                      );
                    }}
                    className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--color-foreground)] bg-[var(--color-muted)]"
                        : "border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-foreground)]/50"
                    }`}
                  >
                    <div className="text-sm font-semibold text-[var(--color-foreground)]">
                      {MODE_OPTIONS[key].label}
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-muted-foreground)] leading-relaxed">
                      {MODE_OPTIONS[key].desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`grid gap-4 ${items.length === 1 ? "sm:grid-cols-2" : ""}`}>
            <label className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[var(--color-foreground)]">
                  Strip document metadata
                </div>
                <div className="text-xs text-[var(--color-muted-foreground)]">
                  Removes author, producer, title, and keyword tags.
                </div>
              </div>
              <input
                type="checkbox"
                checked={stripMetadata}
                onChange={(e) => {
                  setStripMetadata(e.target.checked);
                  setItems((prev) =>
                    prev.map((item) => ({ ...item, status: "ready", result: undefined }))
                  );
                }}
                className="h-4 w-4 accent-[var(--color-primary)] shrink-0"
              />
            </label>

            {items.length === 1 && (
              <div>
                <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
                  Output filename
                </label>
                <input
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  placeholder="compressed.pdf"
                />
              </div>
            )}
          </div>

          {/* File queue */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted-foreground)]">
              <span className="font-mono tabular-nums">
                {items.length} {items.length === 1 ? "PDF" : "PDFs"}
                {completedItems.length > 0 &&
                  ` · ${formatSize(totalOrig)} → ${formatSize(totalComp)} (${
                    totalComp >= totalOrig ? "optimal" : `-${totalPct}%`
                  })`}
              </span>
              <button
                type="button"
                onClick={clearAll}
                className="hover:text-[var(--color-foreground)] cursor-pointer"
              >
                Clear queue
              </button>
            </div>

            <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl bg-[var(--color-background)] overflow-hidden">
              {items.map((item) => {
                const res = item.result;
                const saved =
                  res && res.originalSize > 0
                    ? Math.max(
                        0,
                        Math.round(((res.originalSize - res.compressedSize) / res.originalSize) * 100)
                      )
                    : null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FilePdf size={20} className="text-[var(--color-primary)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--color-foreground)] truncate">
                          {item.file.name}
                        </p>
                        <p className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                          {formatSize(item.file.size)}
                          {item.pageCount !== null ? ` · ${item.pageCount} pg` : ""}
                          {res && (
                            <>
                              {" → "}
                              <span className="text-[var(--color-foreground)]">
                                {formatSize(res.compressedSize)}
                              </span>
                              <span className="ml-1.5 text-[var(--color-primary)]">
                                {res.alreadyOptimal ? "Optimal" : `-${saved}%`}
                              </span>
                            </>
                          )}
                          {item.error && (
                            <span className="ml-1.5 text-[var(--color-destructive)]">
                              {item.error}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {res && (
                        <>
                          <button
                            type="button"
                            onClick={() => sendToMerge(item)}
                            title="Send to Merge PDF"
                            className="hidden sm:inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[var(--color-border)] text-xs font-medium text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] cursor-pointer transition-colors"
                          >
                            Merge
                            <ArrowRight size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadOne(item, items.length === 1)}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[var(--color-border)] text-xs font-medium text-[var(--color-foreground)] hover:border-[var(--color-foreground)] cursor-pointer"
                          >
                            <DownloadSimple size={13} />
                            Save
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.file.name}`}
                        className="p-1.5 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {!singleDone && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={compressAll}
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? (
                  <>
                    <span className="spinner h-4 w-4 border-2" /> Optimizing…
                  </>
                ) : (
                  `Optimize ${items.length} ${items.length === 1 ? "PDF" : "PDFs"} (⌘↵)`
                )}
              </button>
              {completedItems.length >= 2 && (
                <button
                  type="button"
                  onClick={downloadZip}
                  disabled={zipping}
                  className="btn-secondary"
                >
                  <FileZip size={16} />
                  {zipping ? "Building ZIP…" : `Download ZIP (${completedItems.length})`}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[var(--color-destructive)] bg-[var(--color-destructive)]/5 px-4 py-3 text-sm text-[var(--color-destructive)]">
          {error}
        </div>
      )}

      {singleDone && singleDone.result && (
        <div className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-5">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-[var(--color-muted-foreground)]">Original</p>
              <p className="font-mono text-lg font-semibold text-[var(--color-foreground)] tabular-nums mt-0.5">
                {formatSize(singleDone.result.originalSize)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-muted-foreground)]">Output</p>
              <p className="font-mono text-lg font-semibold text-[var(--color-foreground)] tabular-nums mt-0.5">
                {formatSize(singleDone.result.compressedSize)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-muted-foreground)]">Result</p>
              <p className="font-mono text-lg font-semibold text-[var(--color-primary)] tabular-nums mt-0.5">
                {singleDone.result.alreadyOptimal
                  ? "Optimal"
                  : `-${Math.max(
                      0,
                      Math.round(
                        ((singleDone.result.originalSize - singleDone.result.compressedSize) /
                          singleDone.result.originalSize) *
                          100
                      )
                    )}%`}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[var(--color-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--color-foreground)] transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      4,
                      Math.round(
                        (singleDone.result.compressedSize / singleDone.result.originalSize) * 100
                      )
                    )
                  )}%`,
                }}
              />
            </div>
            <p className="text-xs text-[var(--color-muted-foreground)]">
              {singleDone.result.alreadyOptimal
                ? "This PDF is already tightly packed. Keeping the original bytes avoids enlarging your file."
                : `Saved ${formatSize(singleDone.result.originalSize - singleDone.result.compressedSize)} across ${singleDone.result.pages} ${singleDone.result.pages === 1 ? "page" : "pages"}.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => downloadOne(singleDone, true)}
              className="btn-primary flex-1"
            >
              <DownloadSimple size={16} weight="bold" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => sendToMerge(singleDone)}
              className="btn-secondary"
            >
              Send to Merge PDF
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() =>
                setItems((prev) =>
                  prev.map((item) => ({ ...item, status: "ready", result: undefined }))
                )
              }
              className="btn-secondary"
            >
              <ArrowCounterClockwise size={15} />
              Adjust settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
