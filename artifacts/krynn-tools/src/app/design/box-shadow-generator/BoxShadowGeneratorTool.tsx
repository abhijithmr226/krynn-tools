import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { Copy, Check, Plus, Trash } from "@phosphor-icons/react";

interface Props {
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

type PreviewBg = "obsidian" | "light" | "muted";

const DEFAULT_LAYER: ShadowLayer = {
  x: 0,
  y: 12,
  blur: 32,
  spread: -4,
  color: "#F41F23",
  opacity: 35,
  inset: false,
};

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  {
    label: "Crimson Glow",
    values: { layers: [{ x: 0, y: 0, blur: 32, spread: 0, color: "#F41F23", opacity: 45, inset: false }] },
  },
  {
    label: "Soft Card",
    values: { layers: [{ x: 0, y: 8, blur: 24, spread: -4, color: "#000000", opacity: 18, inset: false }] },
  },
  {
    label: "Elevated Modal",
    values: {
      layers: [
        { x: 0, y: 4, blur: 10, spread: -2, color: "#000000", opacity: 25, inset: false },
        { x: 0, y: 24, blur: 48, spread: -12, color: "#000000", opacity: 50, inset: false },
      ],
    },
  },
  {
    label: "Inner Pressed",
    values: { layers: [{ x: 0, y: 4, blur: 12, spread: 0, color: "#000000", opacity: 35, inset: true }] },
  },
];

function hexToRgba(hex: string, opacityPct: number): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${(opacityPct / 100).toFixed(2)})`;
}

export default function BoxShadowGeneratorTool({ relatedTools, schema }: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [layers, setLayers] = useState<ShadowLayer[]>([DEFAULT_LAYER]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [previewBg, setPreviewBg] = useState<PreviewBg>("obsidian");
  const [copiedMode, setCopiedMode] = useState<"css" | "tailwind" | null>(null);

  const safeIdx = Math.min(activeIdx, layers.length - 1);
  const current = layers[safeIdx];

  const shadowValue = layers
    .map(
      (l) =>
        `${l.inset ? "inset " : ""}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${hexToRgba(
          l.color,
          l.opacity
        )}`
    )
    .join(", ");

  const cssValue = `box-shadow: ${shadowValue};`;
  const tailwindValue = `shadow-[${shadowValue.replace(/\s+/g, "_")}]`;

  const updateCurrent = (patch: Partial<ShadowLayer>) => {
    setLayers((prev) => prev.map((l, i) => (i === safeIdx ? { ...l, ...patch } : l)));
  };

  const addLayer = () => {
    if (layers.length >= 3) return;
    setLayers((prev) => [
      ...prev,
      { x: 0, y: 20, blur: 40, spread: -10, color: "#000000", opacity: 40, inset: false },
    ]);
    setActiveIdx(layers.length);
  };

  const removeLayer = (idx: number) => {
    if (layers.length <= 1) return;
    setLayers((prev) => prev.filter((_, i) => i !== idx));
    setActiveIdx(0);
  };

  const applyPreset = (values: Record<string, unknown>) => {
    if (Array.isArray(values.layers) && values.layers.length > 0) {
      setLayers(values.layers as ShadowLayer[]);
      setActiveIdx(0);
    }
  };

  const handleCopy = async (mode: "css" | "tailwind") => {
    await navigator.clipboard.writeText(mode === "css" ? cssValue : tailwindValue);
    setCopiedMode(mode);
    addHistoryEntry("design", "box-shadow-generator", `${layers.length}-layer shadow copied (${mode.toUpperCase()})`);
    setTimeout(() => setCopiedMode(null), 1800);
  };

  const stageClass =
    previewBg === "obsidian"
      ? "bg-[#050507] border-white/10"
      : previewBg === "light"
      ? "bg-[#F4F4F7] border-zinc-200"
      : "bg-[var(--color-muted)] border-[var(--color-border)]";

  return (
    <ToolLayout
      title="Box Shadow Generator Online Free"
      subtitle="Craft single or multi-layer CSS shadows and neon glows with live preview and Tailwind export."
      categorySlug="design"
      toolSlug="box-shadow-generator"
      howToUse={[
        "Pick a built-in preset or adjust offset, blur, spread, color, and opacity.",
        "Stack up to 3 shadow layers for realistic elevation or glowing depth.",
        "Copy production-ready CSS or Tailwind arbitrary shadow classes.",
      ]}
      faq={[
        { question: "Why use multiple shadow layers?", answer: "Combining a tight contact shadow with a wider ambient shadow produces far more natural depth than a single blur." },
        { question: "What does inset do?", answer: "An inset shadow renders inside the box border to create recessed or pressed-in surfaces." },
        { question: "Does Tailwind export work directly?", answer: "Yes. Paste the generated shadow-[...] class into your JSX/HTML element using Tailwind CSS v3 or v4." },
      ]}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="design"
          toolSlug="box-shadow-generator"
          currentValues={{ layers }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            {/* Layer selector */}
            <div className="flex flex-wrap items-center gap-2">
              {layers.map((_, idx) => (
                <div key={idx} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                      safeIdx === idx
                        ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                        : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    Layer {idx + 1}
                  </button>
                  {layers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLayer(idx)}
                      aria-label={`Remove layer ${idx + 1}`}
                      className="ml-1 p-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] cursor-pointer"
                    >
                      <Trash size={12} />
                    </button>
                  )}
                </div>
              ))}
              {layers.length < 3 && (
                <button
                  type="button"
                  onClick={addLayer}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full border border-dashed border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] cursor-pointer"
                >
                  <Plus size={12} weight="bold" />
                  Add layer
                </button>
              )}
            </div>

            <div className="space-y-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              {([
                { label: "Horizontal Offset", key: "x" as const, min: -80, max: 80, suffix: "px" },
                { label: "Vertical Offset", key: "y" as const, min: -80, max: 80, suffix: "px" },
                { label: "Blur Radius", key: "blur" as const, min: 0, max: 140, suffix: "px" },
                { label: "Spread Radius", key: "spread" as const, min: -60, max: 60, suffix: "px" },
                { label: "Opacity", key: "opacity" as const, min: 0, max: 100, suffix: "%" },
              ]).map((s) => (
                <div key={s.key}>
                  <div className="mb-1 flex items-center justify-between text-xs font-medium">
                    <span className="text-[var(--color-muted-foreground)]">{s.label}</span>
                    <span className="font-mono tabular-nums text-[var(--color-foreground)]">
                      {current[s.key]}
                      {s.suffix}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={current[s.key]}
                    onChange={(e) => updateCurrent({ [s.key]: Number(e.target.value) })}
                    className="w-full accent-[var(--color-primary)] cursor-pointer"
                  />
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--color-border)]">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={current.color}
                    onChange={(e) => updateCurrent({ color: e.target.value })}
                    className="h-9 w-9 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent"
                  />
                  <span className="font-mono text-xs text-[var(--color-muted-foreground)]">{current.color}</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={current.inset}
                    onChange={(e) => updateCurrent({ inset: e.target.checked })}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  Inset shadow
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className={`relative h-72 w-full rounded-2xl border flex items-center justify-center p-6 transition-colors ${stageClass}`}>
              <div className="absolute top-3 right-3 inline-flex gap-1 p-1 rounded-full bg-black/40 backdrop-blur-sm">
                {(["obsidian", "light", "muted"] as const).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setPreviewBg(bg)}
                    className={`px-2.5 py-1 text-[10px] font-semibold rounded-full capitalize cursor-pointer ${
                      previewBg === bg ? "bg-white text-black" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
              <div
                className={`h-36 w-48 rounded-2xl border flex items-center justify-center text-xs font-semibold ${
                  previewBg === "light"
                    ? "bg-white border-zinc-200 text-zinc-900"
                    : "bg-[#111116] border-white/10 text-white"
                }`}
                style={{ boxShadow: shadowValue }}
              >
                Preview Card
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                <code className="flex-1 font-mono text-xs text-[var(--color-foreground)] overflow-x-auto whitespace-nowrap">
                  {cssValue}
                </code>
                <button type="button" onClick={() => handleCopy("css")} className="btn-primary !min-h-[34px] !py-1.5 !px-3.5 !text-xs shrink-0">
                  {copiedMode === "css" ? <Check size={13} weight="bold" /> : <Copy size={13} />}
                  {copiedMode === "css" ? "Copied" : "Copy CSS"}
                </button>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                <code className="flex-1 font-mono text-xs text-[var(--color-muted-foreground)] overflow-x-auto whitespace-nowrap">
                  {tailwindValue}
                </code>
                <button type="button" onClick={() => handleCopy("tailwind")} className="btn-secondary !min-h-[34px] !py-1.5 !px-3 !text-xs shrink-0">
                  {copiedMode === "tailwind" ? <Check size={13} weight="bold" /> : <Copy size={13} />}
                  {copiedMode === "tailwind" ? "Copied" : "Tailwind"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
