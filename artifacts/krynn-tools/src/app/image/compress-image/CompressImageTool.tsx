import { useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import JSZip from "jszip";
import imageCompression from "browser-image-compression";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import {
  setWorkflowHandoff,
  consumeWorkflowHandoff,
  blobToFile,
} from "@/lib/workflow-handoff";
import { UploadSimple, DownloadSimple, X, FileZip, ArrowRight } from "@phosphor-icons/react";

interface CompressImageToolProps {
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

type OutputFormat = "original" | "image/jpeg" | "image/webp" | "image/png";

interface QueueItem {
  id: string;
  file: File;
  previewUrl: string;
  compressedBlob: Blob | null;
  compressedUrl: string | null;
  status: "ready" | "working" | "done" | "error";
  error?: string;
}

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "WebP 75% (1920px)", values: { quality: 75, format: "image/webp", maxDim: 1920 } },
  { label: "JPEG 80% (Email)", values: { quality: 80, format: "image/jpeg", maxDim: 1600 } },
  { label: "Compact 55%", values: { quality: 55, format: "image/webp", maxDim: 1280 } },
];

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function getExt(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/webp") return "webp";
  if (mime === "image/png") return "png";
  return "img";
}

export default function CompressImageTool({
  relatedTools,
  schema,
}: CompressImageToolProps) {
  const { addHistoryEntry } = useWorkspace();
  const [, setLocation] = useLocation();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<OutputFormat>("original");
  const [maxDim, setMaxDim] = useState(0);
  const [loading, setLoading] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [dropActive, setDropActive] = useState(false);
  const [comparePos, setComparePos] = useState(50);

  const enqueueFiles = useCallback((files: File[]) => {
    const valid = files.filter((f) =>
      f.type.match(/^image\/(jpeg|png|webp)$/)
    );
    if (valid.length === 0) {
      setError("Please upload JPG, PNG, or WebP images.");
      return;
    }
    setError("");
    const next: QueueItem[] = valid.map((f) => ({
      id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2, 7)}`,
      file: f,
      previewUrl: URL.createObjectURL(f),
      compressedBlob: null,
      compressedUrl: null,
      status: "ready",
    }));
    setItems((prev) => [...prev, ...next]);
  }, []);

  useEffect(() => {
    const payload = consumeWorkflowHandoff("image/compress-image");
    if (payload) {
      enqueueFiles([payload.file]);
      setHandoffNotice(`Loaded "${payload.file.name}" from ${payload.sourceTool}.`);
    }
  }, [enqueueFiles]);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      enqueueFiles(Array.from(fileList));
    },
    [enqueueFiles]
  );

  const applyPreset = (values: Record<string, unknown>) => {
    if (typeof values.quality === "number") setQuality(values.quality);
    if (
      values.format === "original" ||
      values.format === "image/jpeg" ||
      values.format === "image/webp" ||
      values.format === "image/png"
    ) {
      setFormat(values.format);
    }
    if (typeof values.maxDim === "number") setMaxDim(values.maxDim);
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.compressedUrl) URL.revokeObjectURL(target.compressedUrl);
      }
      return prev.filter((x) => x.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((item) => {
      URL.revokeObjectURL(item.previewUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setItems([]);
    setError("");
  };

  const compressAll = useCallback(async () => {
    if (items.length === 0) return;
    setLoading(true);
    setError("");
    let totalBefore = 0;
    let totalAfter = 0;
    let doneCount = 0;

    const updated: QueueItem[] = [];
    for (const item of items) {
      try {
        const targetType = format === "original" ? item.file.type : format;
        const result = await imageCompression(item.file, {
          maxSizeMB: 15,
          maxWidthOrHeight: maxDim > 0 ? maxDim : 4096,
          useWebWorker: true,
          initialQuality: quality / 100,
          fileType: targetType,
        });
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
        totalBefore += item.file.size;
        totalAfter += result.size;
        doneCount++;
        updated.push({
          ...item,
          compressedBlob: result,
          compressedUrl: URL.createObjectURL(result),
          status: "done",
          error: undefined,
        });
      } catch {
        updated.push({
          ...item,
          status: "error",
          error: "Compression failed",
        });
      }
    }

    setItems(updated);
    setLoading(false);

    if (doneCount > 0 && totalBefore > 0) {
      const savedPct = Math.round(((totalBefore - totalAfter) / totalBefore) * 100);
      addHistoryEntry(
        "image",
        "compress-image",
        `${doneCount} ${doneCount === 1 ? "image" : "images"} (${formatSize(totalBefore)} → ${formatSize(totalAfter)}, ${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})`
      );
    }
  }, [items, format, maxDim, quality, addHistoryEntry]);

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

  const downloadOne = (item: QueueItem) => {
    if (!item.compressedBlob || !item.compressedUrl) return;
    const ext = getExt(item.compressedBlob.type || item.file.type);
    const a = document.createElement("a");
    a.href = item.compressedUrl;
    a.download = `${item.file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`;
    a.click();
  };

  const downloadZip = async () => {
    const done = items.filter((item) => item.compressedBlob);
    if (done.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const item of done) {
        if (!item.compressedBlob) continue;
        const ext = getExt(item.compressedBlob.type || item.file.type);
        const base = item.file.name.replace(/\.[^.]+$/, "");
        let name = `${base}-compressed.${ext}`;
        let counter = 2;
        while (usedNames.has(name)) {
          name = `${base}-compressed-${counter}.${ext}`;
          counter++;
        }
        usedNames.add(name);
        zip.file(name, item.compressedBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "krynn-compressed-images.zip";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  const sendToResize = (item: QueueItem) => {
    const blob = item.compressedBlob ?? item.file;
    const ext = getExt(blob.type || item.file.type);
    const filename = item.compressedBlob
      ? `${item.file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`
      : item.file.name;
    setWorkflowHandoff(
      "image/resize-image",
      blobToFile(blob, filename, item.file.type || "image/png"),
      "Compress Image"
    );
    setLocation("/image/resize-image");
  };

  const completedItems = items.filter((x) => x.compressedBlob);
  const totalOrig = completedItems.reduce((s, x) => s + x.file.size, 0);
  const totalComp = completedItems.reduce((s, x) => s + (x.compressedBlob?.size ?? 0), 0);
  const totalSavedPct =
    totalOrig > 0 ? Math.round(((totalOrig - totalComp) / totalOrig) * 100) : 0;
  const singleCompare =
    items.length === 1 && items[0].compressedUrl ? items[0] : null;

  return (
    <ToolLayout
      title="Compress Image Online Free"
      subtitle="Batch compress JPEG, PNG, and WebP images locally with format conversion and live before/after comparison."
      categorySlug="image"
      toolSlug="compress-image"
      howToUse={[
        "Drop one or multiple JPG, PNG, or WebP images into the workspace.",
        "Adjust quality, output format, and optional max dimension cap — or load a preset.",
        "Run compression (⌘↵) and compare the before/after preview.",
        "Download individual files or export the entire batch at once.",
      ]}
      faq={[
        {
          question: "Can I compress multiple images at once?",
          answer:
            "Yes. Drop as many JPG, PNG, or WebP files as needed into the batch queue and compress them all locally in one pass.",
        },
        {
          question: "Which output format gives the smallest file size?",
          answer:
            "WebP typically delivers 25–35% smaller files than JPEG at equivalent visual quality while keeping crisp detail and transparency support.",
        },
        {
          question: "Are my images uploaded to a server?",
          answer:
            "No. Compression runs completely inside your browser using a Web Worker and never leaves your device.",
        },
      ]}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="image"
          toolSlug="compress-image"
          currentValues={{ quality, format, maxDim }}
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
            handleFiles(e.dataTransfer.files);
          }}
          className={`drop-zone ${dropActive ? "active" : ""}`}
        >
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
            id="compress-img-upload"
          />
          <label htmlFor="compress-img-upload" className="cursor-pointer block">
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]">
                <UploadSimple size={22} />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-[var(--color-foreground)]">
                  Drop one or more images here
                </p>
                <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
                  or click to select multiple files
                </p>
              </div>
              <p className="font-mono text-[11px] text-[var(--color-muted-foreground)]">
                JPG · PNG · WEBP · BATCH SUPPORTED
              </p>
            </div>
          </label>
        </div>

        {/* Settings */}
        <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-foreground)] mb-2">
              <span>Quality</span>
              <span className="font-mono tabular-nums">{quality}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full cursor-pointer accent-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
              Output format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
            >
              <option value="original">Keep original</option>
              <option value="image/webp">WebP (smallest)</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
              Max dimension
            </label>
            <select
              value={maxDim}
              onChange={(e) => setMaxDim(Number(e.target.value))}
            >
              <option value={0}>Keep original size</option>
              <option value={2560}>2560 px</option>
              <option value={1920}>1920 px</option>
              <option value={1280}>1280 px</option>
              <option value={800}>800 px</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="text-sm font-medium text-[var(--color-destructive)]">{error}</p>
        )}

        {/* Single-image Before / After Comparison Slider */}
        {singleCompare && singleCompare.compressedUrl && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
              <span>Before ({formatSize(singleCompare.file.size)})</span>
              <span>Drag slider to compare</span>
              <span>After ({formatSize(singleCompare.compressedBlob?.size ?? 0)})</span>
            </div>
            <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)] select-none">
              <img
                src={singleCompare.compressedUrl}
                alt="Compressed preview"
                className="absolute inset-0 h-full w-full object-contain"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
              >
                <img
                  src={singleCompare.previewUrl}
                  alt="Original preview"
                  className="h-full w-full object-contain bg-[var(--color-muted)]"
                />
              </div>
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow pointer-events-none"
                style={{ left: `${comparePos}%` }}
              />
              <input
                type="range"
                min={0}
                max={100}
                value={comparePos}
                onChange={(e) => setComparePos(Number(e.target.value))}
                aria-label="Compare before and after"
                className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>
        )}

        {/* Queue */}
        {items.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted-foreground)]">
              <span className="font-mono tabular-nums">
                {items.length} {items.length === 1 ? "image" : "images"}
                {completedItems.length > 0 &&
                  ` · ${formatSize(totalOrig)} → ${formatSize(totalComp)} (${
                    totalSavedPct >= 0 ? `-${totalSavedPct}%` : `+${Math.abs(totalSavedPct)}%`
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
                const saved =
                  item.compressedBlob && item.file.size > 0
                    ? Math.round((1 - item.compressedBlob.size / item.file.size) * 100)
                    : null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="h-10 w-10 rounded-md object-cover border border-[var(--color-border)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--color-foreground)] truncate">
                          {item.file.name}
                        </p>
                        <p className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                          {formatSize(item.file.size)}
                          {item.compressedBlob && (
                            <>
                              {" → "}
                              <span className="text-[var(--color-foreground)]">
                                {formatSize(item.compressedBlob.size)}
                              </span>
                              {saved !== null && (
                                <span className="ml-1.5 text-[var(--color-primary)]">
                                  {saved >= 0 ? `-${saved}%` : `+${Math.abs(saved)}%`}
                                </span>
                              )}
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
                      {item.compressedBlob && (
                        <>
                          <button
                            type="button"
                            onClick={() => sendToResize(item)}
                            title="Send to Resize Image"
                            className="hidden sm:inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-[var(--color-border)] text-xs font-medium text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] cursor-pointer transition-colors"
                          >
                            Resize
                            <ArrowRight size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadOne(item)}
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

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={compressAll}
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? (
                  <>
                    <span className="spinner h-4 w-4 border-2" /> Compressing…
                  </>
                ) : (
                  `Compress ${items.length} ${items.length === 1 ? "image" : "images"} (⌘↵)`
                )}
              </button>
              {completedItems.length > 0 && completedItems.length === 1 && (
                <button
                  type="button"
                  onClick={() => sendToResize(completedItems[0])}
                  className="btn-secondary"
                >
                  Send to Resize Image
                  <ArrowRight size={15} />
                </button>
              )}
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
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
