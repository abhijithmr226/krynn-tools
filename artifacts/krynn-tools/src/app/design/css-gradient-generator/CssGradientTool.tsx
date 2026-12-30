import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { Copy, Check, Shuffle } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

type GradientType = "linear" | "radial" | "conic";

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "Krynn Crimson", values: { type: "linear", angle: 135, color1: "#FF2E33", color2: "#8E060C", color3: "#050507", useThird: true } },
  { label: "Neon Sunset", values: { type: "linear", angle: 120, color1: "#FF512F", color2: "#DD2476", useThird: false } },
  { label: "Ocean Glass", values: { type: "linear", angle: 145, color1: "#2563EB", color2: "#06B6D4", color3: "#10B981", useThird: true } },
  { label: "Obsidian Glow", values: { type: "radial", angle: 135, color1: "#F41F23", color2: "#16161C", color3: "#050507", useThird: true } },
];

const QUICK_PALETTES: Array<[string, string]> = [
  ["#F41F23", "#111117"],
  ["#6366F1", "#EC4899"],
  ["#0EA5E9", "#10B981"],
  ["#F59E0B", "#EF4444"],
  ["#8B5CF6", "#06B6D4"],
];

function randomHex(): string {
  return `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;
}

export default function CssGradientTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [color1, setColor1] = useState("#FF2E33");
  const [color2, setColor2] = useState("#8E060C");
  const [color3, setColor3] = useState("#050507");
  const [useThird, setUseThird] = useState(true);
  const [gradientType, setGradientType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(135);
  const [copiedMode, setCopiedMode] = useState<"css" | "tailwind" | null>(null);

  const stops = useThird ? `${color1}, ${color2}, ${color3}` : `${color1}, ${color2}`;
  const cssValue =
    gradientType === "linear"
      ? `linear-gradient(${angle}deg, ${stops})`
      : gradientType === "radial"
      ? `radial-gradient(circle, ${stops})`
      : `conic-gradient(from ${angle}deg, ${stops})`;

  const fullCss = `background: ${cssValue};`;
  const tailwindValue = `bg-[${cssValue.replace(/\s+/g, "_")}]`;

  const applyPreset = (values: Record<string, unknown>) => {
    if (values.type === "linear" || values.type === "radial" || values.type === "conic") {
      setGradientType(values.type);
    }
    if (typeof values.angle === "number") setAngle(values.angle);
    if (typeof values.color1 === "string") setColor1(values.color1);
    if (typeof values.color2 === "string") setColor2(values.color2);
    if (typeof values.color3 === "string") setColor3(values.color3);
    if (typeof values.useThird === "boolean") setUseThird(values.useThird);
  };

  const handleCopy = async (mode: "css" | "tailwind") => {
    await navigator.clipboard.writeText(mode === "css" ? fullCss : tailwindValue);
    setCopiedMode(mode);
    addHistoryEntry("design", "css-gradient-generator", `${gradientType} gradient (${color1} → ${color2})`);
    setTimeout(() => setCopiedMode(null), 1800);
  };

  const randomize = () => {
    setColor1(randomHex());
    setColor2(randomHex());
    setColor3(randomHex());
    setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="design"
      toolSlug="css-gradient-generator"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="design"
          toolSlug="css-gradient-generator"
          currentValues={{ type: gradientType, angle, color1, color2, color3, useThird }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)]">
                {(["linear", "radial", "conic"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setGradientType(t)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-full capitalize transition-all cursor-pointer ${
                      gradientType === t
                        ? "bg-[var(--color-primary)] text-white shadow-[0_0_12px_rgba(244,31,35,0.35)]"
                        : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button type="button" onClick={randomize} className="btn-secondary !min-h-[36px] !py-1.5 !px-3 !text-xs">
                <Shuffle size={14} />
                Randomize
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              {([
                { label: "Color Stop 1", value: color1, set: setColor1 },
                { label: "Color Stop 2", value: color2, set: setColor2 },
              ]).map((s) => (
                <div key={s.label}>
                  <label className="mb-1 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    {s.label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={s.value}
                      onChange={(e) => s.set(e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={s.value}
                      onChange={(e) => s.set(e.target.value)}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              ))}

              <div className="pt-2 border-t border-[var(--color-border)]">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer mb-2">
                  <input
                    type="checkbox"
                    checked={useThird}
                    onChange={(e) => setUseThird(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  Add 3rd color stop
                </label>
                {useThird && (
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={color3}
                      onChange={(e) => setColor3(e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={color3}
                      onChange={(e) => setColor3(e.target.value)}
                      className="font-mono text-xs"
                    />
                  </div>
                )}
              </div>

              {gradientType !== "radial" && (
                <div className="pt-2 border-t border-[var(--color-border)]">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[var(--color-muted-foreground)]">
                    <span>Angle</span>
                    <span className="font-mono tabular-nums">{angle}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    className="w-full accent-[var(--color-primary)] cursor-pointer"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[var(--color-muted-foreground)]">Quick:</span>
              {QUICK_PALETTES.map(([a, b]) => (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => {
                    setColor1(a);
                    setColor2(b);
                    setUseThird(false);
                  }}
                  aria-label={`Apply gradient ${a} to ${b}`}
                  className="h-6 w-12 rounded-full border border-white/20 cursor-pointer hover:scale-105 transition-transform"
                  style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div
              className="h-64 sm:h-72 w-full rounded-2xl border border-[var(--color-border)] shadow-inner"
              style={{ background: cssValue }}
            />

            <div className="space-y-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                <code className="flex-1 font-mono text-xs text-[var(--color-foreground)] overflow-x-auto whitespace-nowrap">
                  {fullCss}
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
