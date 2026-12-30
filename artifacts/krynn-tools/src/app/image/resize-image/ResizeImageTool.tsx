import { useState, useCallback, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ToolLayout, FileDropZone, type CompleteGuideSection } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import {
  setWorkflowHandoff,
  consumeWorkflowHandoff,
  blobToFile,
} from "@/lib/workflow-handoff";
import { DownloadSimple, Lock, LockOpen, ArrowRight, X } from "@phosphor-icons/react";

interface ResizeImageToolProps {
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
  completeGuide?: CompleteGuideSection[];
}

type FitMode = "stretch" | "contain" | "cover";
type OutputFormat = "original" | "image/png" | "image/jpeg" | "image/webp";

const DIMENSION_PRESETS = [
  { label: "Full HD", width: 1920, height: 1080 },
  { label: "HD", width: 1280, height: 720 },
  { label: "Square", width: 1080, height: 1080 },
  { label: "Story", width: 1080, height: 1920 },
  { label: "OG Card", width: 1200, height: 630 },
  { label: "LinkedIn", width: 1584, height: 396 },
];

const SCALE_PERCENTAGES = [25, 50, 75, 150, 200];

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "Web OG 1200×630", values: { width: 1200, height: 630, fit: "cover", format: "image/webp", quality: 85, lockAspect: false } },
  { label: "IG Square 1080", values: { width: 1080, height: 1080, fit: "cover", format: "image/jpeg", quality: 88, lockAspect: false } },
  { label: "Full HD WebP", values: { width: 1920, height: 1080, fit: "contain", format: "image/webp", quality: 82, lockAspect: true } },
];

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function getExt(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/webp") return "webp";
  return "png";
}

export default function ResizeImageTool({
  relatedTools,
  schema,
  completeGuide,
}: ResizeImageToolProps) {
  const { addHistoryEntry } = useWorkspace();
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [origDims, setOrigDims] = useState<{ width: number; height: number } | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockAspect, setLockAspect] = useState(true);
  const [fit, setFit] = useState<FitMode>("stretch");
  const [format, setFormat] = useState<OutputFormat>("original");
  const [quality, setQuality] = useState(90);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resizedBlob, setResizedBlob] = useState<Blob | null>(null);
  const aspectRef = useRef(1);

  const handleFile = useCallback((f: File) => {
    if (!f.type.match(/^image\/(jpeg|png|webp)$/)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    setError("");
    setFile(f);
    setResizedBlob(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setPreview(url);
      const img = new Image();
      img.onload = () => {
        aspectRef.current = img.width / img.height;
        setOrigDims({ width: img.width, height: img.height });
        setWidth(img.width);
        setHeight(img.height);
      };
      img.src = url;
    };
    reader.readAsDataURL(f);
  }, []);

  useEffect(() => {
    const payload = consumeWorkflowHandoff("image/resize-image");
    if (payload) {
      handleFile(payload.file);
      setHandoffNotice(`Loaded "${payload.file.name}" from ${payload.sourceTool}.`);
    }
  }, [handleFile]);

  const applyPreset = (values: Record<string, unknown>) => {
    if (typeof values.width === "number") setWidth(values.width);
    if (typeof values.height === "number") setHeight(values.height);
    if (typeof values.lockAspect === "boolean") setLockAspect(values.lockAspect);
    if (values.fit === "stretch" || values.fit === "contain" || values.fit === "cover") {
      setFit(values.fit);
    }
    if (
      values.format === "original" ||
      values.format === "image/png" ||
      values.format === "image/jpeg" ||
      values.format === "image/webp"
    ) {
      setFormat(values.format);
    }
    if (typeof values.quality === "number") setQuality(values.quality);
    setResizedBlob(null);
  };

  const handleWidthChange = useCallback(
    (val: number) => {
      const safe = Math.max(1, val || 1);
      setWidth(safe);
      if (lockAspect) setHeight(Math.max(1, Math.round(safe / aspectRef.current)));
      setResizedBlob(null);
    },
    [lockAspect]
  );

  const handleHeightChange = useCallback(
    (val: number) => {
      const safe = Math.max(1, val || 1);
      setHeight(safe);
      if (lockAspect) setWidth(Math.max(1, Math.round(safe * aspectRef.current)));
      setResizedBlob(null);
    },
    [lockAspect]
  );

  const applyScalePct = (pct: number) => {
    if (!origDims) return;
    setWidth(Math.max(1, Math.round((origDims.width * pct) / 100)));
    setHeight(Math.max(1, Math.round((origDims.height * pct) / 100)));
    setResizedBlob(null);
  };

  const handleResize = useCallback(async () => {
    if (!preview || !file) return;
    setLoading(true);
    setError("");
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = preview;
      });
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      const mime = format === "original" ? file.type || "image/png" : format;
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }

      if (fit === "stretch") {
        ctx.drawImage(img, 0, 0, width, height);
      } else if (fit === "contain") {
        const scale = Math.min(width / img.width, height / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
      } else {
        const scale = Math.max(width / img.width, height / img.height);
        const sw = width / scale;
        const sh = height / scale;
        const sx = (img.width - sw) / 2;
        const sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
      }

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Export failed"))),
          mime,
          mime === "image/png" ? undefined : quality / 100
        )
      );
      setResizedBlob(blob);
      addHistoryEntry(
        "image",
        "resize-image",
        `${file.name} → ${width}×${height} ${getExt(mime).toUpperCase()} (${formatSize(blob.size)})`
      );
    } catch {
      setError("Resize failed. Please try again with smaller dimensions.");
    } finally {
      setLoading(false);
    }
  }, [preview, file, width, height, fit, format, quality, addHistoryEntry]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && file && !loading) {
        e.preventDefault();
        handleResize();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [file, loading, handleResize]);

  const handleDownload = useCallback(() => {
    if (!resizedBlob || !file) return;
    const url = URL.createObjectURL(resizedBlob);
    const a = document.createElement("a");
    const ext = getExt(resizedBlob.type);
    a.href = url;
    a.download = `${file.name.replace(/\.[^.]+$/, "")}-${width}x${height}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [resizedBlob, file, width, height]);

  const handleSendToCompress = useCallback(() => {
    if (!resizedBlob || !file) return;
    const ext = getExt(resizedBlob.type);
    const filename = `${file.name.replace(/\.[^.]+$/, "")}-${width}x${height}.${ext}`;
    setWorkflowHandoff(
      "image/compress-image",
      blobToFile(resizedBlob, filename, file.type || "image/png"),
      "Resize Image"
    );
    setLocation("/image/compress-image");
  }, [resizedBlob, file, width, height, setLocation]);

  return (
    <ToolLayout
      title="Resize Image Online Free"
      subtitle="Resize to exact pixels, scale percentages, or social presets with fit modes and format export."
      categorySlug="image"
      toolSlug="resize-image"
      howToUse={[
        "Drop a JPG, PNG, or WebP image into the workspace.",
        "Enter dimensions, pick a percentage scale, or apply a preset.",
        "Choose fit mode (stretch, contain, or cover) and export format.",
        "Click Resize (⌘↵) and download your image.",
      ]}
      faq={[
        {
          question: "What is the difference between Stretch, Contain, and Cover?",
          answer:
            "Stretch fills the target dimensions exactly. Contain fits the entire image inside without cropping. Cover crops evenly to fill the target frame without distortion.",
        },
        {
          question: "Can I export in WebP or JPEG instead of PNG?",
          answer:
            "Yes. Choose Keep original, PNG, JPEG, or WebP and adjust quality for lossy exports.",
        },
        {
          question: "Is my image uploaded to a server?",
          answer:
            "No. All resizing runs locally in your browser using the HTML Canvas API.",
        },
      ]}
      relatedTools={relatedTools}
      schema={schema}
      completeGuide={completeGuide}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="image"
          toolSlug="resize-image"
          currentValues={{ width, height, fit, format, quality, lockAspect }}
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

        {!file && <FileDropZone accept=".jpg,.jpeg,.png,.webp" onFile={handleFile} />}

        {file && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-foreground)]">
                    {file.name}
                  </p>
                  <p className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                    {origDims ? `${origDims.width} × ${origDims.height} px · ` : ""}
                    {formatSize(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreview("");
                    setOrigDims(null);
                    setResizedBlob(null);
                    setError("");
                  }}
                  className="text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                >
                  Change image
                </button>
              </div>
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="mx-auto max-h-56 rounded-lg object-contain"
                />
              )}
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 space-y-4">
              {/* Quick scale & presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--color-muted-foreground)] mr-1">
                  Scale:
                </span>
                {SCALE_PERCENTAGES.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyScalePct(pct)}
                    className="px-2.5 py-1 text-xs font-mono rounded-md border border-[var(--color-border)] hover:border-[var(--color-foreground)] text-[var(--color-foreground)] cursor-pointer"
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--color-muted-foreground)] mr-1">
                  Sizes:
                </span>
                {DIMENSION_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setLockAspect(false);
                      setWidth(p.width);
                      setHeight(p.height);
                      setResizedBlob(null);
                    }}
                    className="px-2.5 py-1 text-xs rounded-md border border-[var(--color-border)] hover:border-[var(--color-foreground)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    {p.label} ({p.width}×{p.height})
                  </button>
                ))}
              </div>

              {/* Dimensions */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-5">
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={width}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                  />
                </div>
                <div className="sm:col-span-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setLockAspect((prev) => !prev)}
                    title={lockAspect ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                    aria-label="Toggle aspect ratio lock"
                    className={`h-[42px] w-full sm:w-11 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      lockAspect
                        ? "border-[var(--color-foreground)] bg-[var(--color-muted)] text-[var(--color-foreground)]"
                        : "border-[var(--color-border)] text-[var(--color-muted-foreground)]"
                    }`}
                  >
                    {lockAspect ? <Lock size={16} /> : <LockOpen size={16} />}
                  </button>
                </div>
                <div className="sm:col-span-5">
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Height (px)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={height}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                  />
                </div>
              </div>

              {/* Fit & Export */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--color-border)]">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Fit mode
                  </label>
                  <select
                    value={fit}
                    onChange={(e) => {
                      setFit(e.target.value as FitMode);
                      setResizedBlob(null);
                    }}
                  >
                    <option value="stretch">Stretch to fill</option>
                    <option value="contain">Contain (no crop)</option>
                    <option value="cover">Cover (smart crop)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Output format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => {
                      setFormat(e.target.value as OutputFormat);
                      setResizedBlob(null);
                    }}
                  >
                    <option value="original">Original format</option>
                    <option value="image/webp">WebP</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/png">PNG</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--color-muted-foreground)] mb-2">
                    <span>Quality</span>
                    <span className="font-mono tabular-nums">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={quality}
                    onChange={(e) => {
                      setQuality(Number(e.target.value));
                      setResizedBlob(null);
                    }}
                    className="w-full accent-[var(--color-primary)] cursor-pointer mt-1"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="text-sm font-medium text-[var(--color-destructive)]">{error}</p>
            )}

            {!resizedBlob ? (
              <button
                type="button"
                onClick={handleResize}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? (
                  <>
                    <span className="spinner h-4 w-4 border-2" /> Resizing…
                  </>
                ) : (
                  `Resize to ${width}×${height} (⌘↵)`
                )}
              </button>
            ) : (
              <div className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[var(--color-foreground)]">
                    Ready to download
                  </span>
                  <span className="font-mono text-xs text-[var(--color-muted-foreground)] tabular-nums">
                    {width} × {height} px · {getExt(resizedBlob.type).toUpperCase()} ·{" "}
                    {formatSize(resizedBlob.size)}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="btn-primary flex-1"
                  >
                    <DownloadSimple size={16} weight="bold" />
                    Download resized image
                  </button>
                  <button
                    type="button"
                    onClick={handleSendToCompress}
                    className="btn-secondary"
                  >
                    Send to Compress
                    <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setResizedBlob(null)}
                    className="btn-secondary"
                  >
                    Resize again
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
