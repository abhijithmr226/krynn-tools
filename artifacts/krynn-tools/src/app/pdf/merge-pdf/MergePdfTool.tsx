import { useState, useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { PDFDocument } from "pdf-lib";
import { useWorkspace } from "@/lib/workspace-store";
import {
  setWorkflowHandoff,
  consumeWorkflowHandoff,
  blobToFile,
} from "@/lib/workflow-handoff";
import {
  UploadSimple,
  ArrowUp,
  ArrowDown,
  X,
  FilePdf,
  DownloadSimple,
  DotsSixVertical,
  ArrowRight,
} from "@phosphor-icons/react";

interface PdfFileItem {
  id: string;
  file: File;
  name: string;
  pageCount: number | null;
  pageRange: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function parsePageRange(rangeStr: string, totalPages: number): number[] {
  const cleaned = rangeStr.trim();
  if (!cleaned) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices: number[] = [];
  const seen = new Set<number>();
  for (const part of cleaned.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const match = token.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page range "${token}"`);
    const start = Math.max(1, parseInt(match[1], 10));
    const end = match[2] ? Math.min(totalPages, parseInt(match[2], 10)) : start;
    if (start > totalPages || start > end) {
      throw new Error(`Page range "${token}" is out of bounds (1-${totalPages})`);
    }
    for (let p = start; p <= end; p++) {
      const idx = p - 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    }
  }
  if (indices.length === 0) {
    throw new Error("No valid pages selected.");
  }
  return indices;
}

export default function MergePdfTool() {
  const { addHistoryEntry } = useWorkspace();
  const [, setLocation] = useLocation();
  const [files, setFiles] = useState<PdfFileItem[]>([]);
  const [outputName, setOutputName] = useState("merged.pdf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);
  const [lastMerged, setLastMerged] = useState<{
    blob: Blob;
    filename: string;
    pages: number;
  } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropOver, setDropOver] = useState(false);

  const enqueuePdfFiles = useCallback(async (pdfFiles: File[]) => {
    const valid = pdfFiles.filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (valid.length === 0) {
      setError("Please upload PDF files only.");
      return;
    }
    setError("");
    const items: PdfFileItem[] = await Promise.all(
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
          name: f.name,
          pageCount,
          pageRange: "",
        };
      })
    );
    setFiles((prev) => [...prev, ...items]);
  }, []);

  useEffect(() => {
    const payload = consumeWorkflowHandoff("pdf/merge-pdf");
    if (payload) {
      enqueuePdfFiles([payload.file]);
      setHandoffNotice(`Loaded "${payload.file.name}" from ${payload.sourceTool}. Add more PDFs to merge.`);
    }
  }, [enqueuePdfFiles]);

  const handleFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles) return;
      enqueuePdfFiles(Array.from(newFiles));
    },
    [enqueuePdfFiles]
  );

  const totalSize = useMemo(
    () => files.reduce((sum, item) => sum + item.file.size, 0),
    [files]
  );

  const totalPages = useMemo(
    () => files.reduce((sum, item) => sum + (item.pageCount ?? 0), 0),
    [files]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const updateRange = (id: string, value: string) => {
    setFiles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pageRange: value } : item))
    );
  };

  const moveFile = (index: number, direction: "up" | "down") => {
    setFiles((prev) => {
      const arr = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= arr.length) return arr;
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return arr;
    });
  };

  const handleReorderDrop = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    setFiles((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(dragIndex, 1);
      arr.splice(targetIndex, 0, moved);
      return arr;
    });
    setDragIndex(null);
  };

  const merge = useCallback(async () => {
    if (files.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const merged = await PDFDocument.create();
      let includedPages = 0;

      for (const item of files) {
        const bytes = await item.file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const indices = parsePageRange(item.pageRange, doc.getPageCount());
        const copiedPages = await merged.copyPages(doc, indices);
        copiedPages.forEach((page) => merged.addPage(page));
        includedPages += indices.length;
      }

      const mergedBytes = await merged.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(mergedBytes)], {
        type: "application/pdf",
      });
      const safeName = (outputName.trim() || "merged.pdf").replace(/(\.pdf)?$/i, ".pdf");
      setLastMerged({ blob, filename: safeName, pages: includedPages });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = safeName;
      a.click();
      URL.revokeObjectURL(url);

      addHistoryEntry(
        "pdf",
        "merge-pdf",
        `Merged ${files.length} PDFs (${includedPages} pages, ${formatSize(blob.size)})`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to merge PDFs. One or more files may be corrupted or encrypted."
      );
    } finally {
      setLoading(false);
    }
  }, [files, outputName, addHistoryEntry]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && files.length >= 2 && !loading) {
        e.preventDefault();
        merge();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [files.length, loading, merge]);

  const downloadLastMerged = () => {
    if (!lastMerged) return;
    const url = URL.createObjectURL(lastMerged.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = lastMerged.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sendMergedToCompress = () => {
    if (!lastMerged) return;
    setWorkflowHandoff(
      "pdf/compress-pdf",
      blobToFile(lastMerged.blob, lastMerged.filename, "application/pdf"),
      "Merge PDF"
    );
    setLocation("/pdf/compress-pdf");
  };

  return (
    <div className="space-y-6">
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
          setDropOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropOver(false);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDropOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`drop-zone ${dropOver ? "active" : ""}`}
      >
        <input
          type="file"
          accept=".pdf"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          id="merge-upload"
        />
        <label htmlFor="merge-upload" className="cursor-pointer block">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]">
              <UploadSimple size={22} />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[var(--color-foreground)]">
                Drop multiple PDF files here
              </p>
              <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
                or click to browse and append more files
              </p>
            </div>
            <p className="font-mono text-[11px] text-[var(--color-muted-foreground)]">
              PDF · DRAG ROWS TO REORDER
            </p>
          </div>
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted-foreground)]">
            <span className="font-mono tabular-nums">
              {files.length} {files.length === 1 ? "file" : "files"} · {totalPages} total pages ·{" "}
              {formatSize(totalSize)}
            </span>
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                setError("");
              }}
              className="hover:text-[var(--color-foreground)] cursor-pointer"
            >
              Clear all
            </button>
          </div>

          <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl bg-[var(--color-background)] overflow-hidden">
            {files.map((item, i) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleReorderDrop(i)}
                className={`flex flex-col sm:flex-row sm:items-center gap-3 px-3.5 py-3 transition-colors ${
                  dragIndex === i ? "bg-[var(--color-muted)] opacity-70" : ""
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <DotsSixVertical
                    size={16}
                    className="text-[var(--color-muted-foreground)] cursor-grab shrink-0"
                  />
                  <span className="font-mono text-xs text-[var(--color-muted-foreground)] tabular-nums w-5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <FilePdf size={18} className="text-[var(--color-primary)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--color-foreground)] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[var(--color-muted-foreground)] font-mono tabular-nums">
                      {formatSize(item.file.size)}
                      {item.pageCount !== null ? ` · ${item.pageCount} pg` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:w-auto w-full justify-between sm:justify-end">
                  <input
                    type="text"
                    value={item.pageRange}
                    onChange={(e) => updateRange(item.id, e.target.value)}
                    placeholder={item.pageCount ? `All (1-${item.pageCount})` : "All pages"}
                    aria-label={`Page range for ${item.name}`}
                    className="h-8 w-36 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 font-mono text-xs text-[var(--color-foreground)] focus:border-[var(--color-foreground)]"
                    style={{ minHeight: "auto", padding: "0.25rem 0.5rem" }}
                  />
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveFile(i, "up")}
                      disabled={i === 0}
                      aria-label="Move up"
                      className="rounded p-1.5 text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFile(i, "down")}
                      disabled={i === files.length - 1}
                      aria-label="Move down"
                      className="rounded p-1.5 text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded p-1.5 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] hover:bg-[var(--color-muted)] cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
                Merged filename
              </label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                placeholder="merged.pdf"
              />
            </div>
            <button
              type="button"
              onClick={merge}
              disabled={loading || files.length < 2}
              className="btn-primary sm:w-auto w-full shrink-0"
            >
              {loading ? (
                <>
                  <span className="spinner h-4 w-4 border-2" /> Merging…
                </>
              ) : (
                <>
                  <DownloadSimple size={16} weight="bold" />
                  Merge &amp; download (⌘↵)
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {lastMerged && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          <div className="text-sm">
            <p className="font-semibold text-[var(--color-foreground)]">
              {lastMerged.filename} ready
            </p>
            <p className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
              {lastMerged.pages} pages · {formatSize(lastMerged.blob.size)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadLastMerged}
              className="btn-secondary"
            >
              <DownloadSimple size={15} />
              Download again
            </button>
            <button
              type="button"
              onClick={sendMergedToCompress}
              className="btn-primary"
            >
              Send to Compress PDF
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[var(--color-destructive)] bg-[var(--color-destructive)]/5 px-4 py-3 text-sm text-[var(--color-destructive)]">
          {error}
        </div>
      )}
    </div>
  );
}
