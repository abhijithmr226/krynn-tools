import { useState, useCallback, useEffect } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { ArrowsClockwise, Copy, Check, ShieldCheck } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

type GeneratorMode = "password" | "passphrase";

interface Options {
  mode: GeneratorMode;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  wordCount: number;
  separator: string;
  count: number;
}

const WORD_LIST = [
  "amber", "anchor", "atlas", "aurora", "beacon", "breeze", "canyon", "carbon",
  "cedar", "cipher", "cobalt", "comet", "copper", "coral", "cosmos", "crimson",
  "crystal", "delta", "drift", "eclipse", "ember", "falcon", "fjord", "forge",
  "frost", "galaxy", "glacier", "granite", "harbor", "horizon", "indigo", "island",
  "ivory", "jasper", "kernel", "lagoon", "lantern", "lattice", "legacy", "linen",
  "lotus", "lunar", "magnet", "marble", "meadow", "meteor", "mirage", "nebula",
  "nexus", "nimbus", "north", "oasis", "obsidian", "onyx", "orbit", "orchid",
  "origin", "ozone", "pebble", "phoenix", "pilot", "planet", "prism", "pulse",
  "quartz", "quest", "radar", "raven", "reef", "ridge", "ripple", "river",
  "rocket", "saffron", "saturn", "shadow", "signal", "silver", "solstice", "sonic",
  "spark", "sphere", "spruce", "star", "steel", "stone", "summit", "tempo",
  "timber", "titan", "topaz", "torch", "trail", "tundra", "umbra", "vector",
  "velvet", "vertex", "violet", "voyage", "willow", "winter", "zenith", "zephyr",
];

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  {
    label: "Strong 24-char",
    values: { mode: "password", length: 24, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false, count: 1 },
  },
  {
    label: "Readable 18-char",
    values: { mode: "password", length: 18, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: true, count: 1 },
  },
  {
    label: "Passphrase (5 words)",
    values: { mode: "passphrase", wordCount: 5, separator: "-", uppercase: true, numbers: true, count: 1 },
  },
  {
    label: "API Secret (48)",
    values: { mode: "password", length: 48, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: false, count: 1 },
  },
];

function estimateCrackTime(entropy: number): string {
  // Assumes 1e10 offline guesses/sec for realistic GPU cluster estimate
  const seconds = Math.pow(2, entropy) / 1e10;
  if (seconds < 1) return "Instant";
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hrs`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} yrs`;
  if (years < 1e6) return `${Math.round(years / 1000)}K yrs`;
  if (years < 1e9) return `${Math.round(years / 1e6)}M yrs`;
  return "Centuries+";
}

function calculateEntropy(options: Options): number {
  if (options.mode === "passphrase") {
    const wordBits = options.wordCount * Math.log2(WORD_LIST.length);
    const numBits = options.numbers ? Math.log2(90) : 0;
    return Math.round(wordBits + numBits);
  }
  const pool =
    (options.uppercase ? (options.excludeAmbiguous ? 24 : 26) : 0) +
    (options.lowercase ? (options.excludeAmbiguous ? 25 : 26) : 0) +
    (options.numbers ? (options.excludeAmbiguous ? 8 : 10) : 0) +
    (options.symbols ? 26 : 0);
  if (pool <= 0) return 0;
  return Math.round(options.length * Math.log2(pool));
}

function getStrength(entropy: number): { label: string; color: string; percent: number } {
  if (entropy < 36) return { label: "Weak", color: "#EF4444", percent: 22 };
  if (entropy < 55) return { label: "Fair", color: "#F59E0B", percent: 45 };
  if (entropy < 80) return { label: "Strong", color: "#22C55E", percent: 75 };
  return { label: "Ultra Strong", color: "#10B981", percent: 100 };
}

function randomInt(max: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
}

export default function PasswordGeneratorTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [options, setOptions] = useState<Options>({
    mode: "password",
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
    wordCount: 4,
    separator: "-",
    count: 1,
  });
  const [results, setResults] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | "all" | null>(null);

  const generate = useCallback(() => {
    const batch: string[] = [];

    if (options.mode === "passphrase") {
      for (let b = 0; b < options.count; b++) {
        const words: string[] = [];
        for (let i = 0; i < options.wordCount; i++) {
          let w = WORD_LIST[randomInt(WORD_LIST.length)];
          if (options.uppercase) w = w.charAt(0).toUpperCase() + w.slice(1);
          words.push(w);
        }
        let phrase = words.join(options.separator);
        if (options.numbers) phrase += `${options.separator}${10 + randomInt(90)}`;
        batch.push(phrase);
      }
    } else {
      const upper = options.excludeAmbiguous ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const lower = options.excludeAmbiguous ? "abcdefghijkmnpqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
      const nums = options.excludeAmbiguous ? "23456789" : "0123456789";
      const syms = "!@#$%^&*()_+-=[]{}|;:,.<>?";

      let charset = "";
      if (options.uppercase) charset += upper;
      if (options.lowercase) charset += lower;
      if (options.numbers) charset += nums;
      if (options.symbols) charset += syms;

      if (!charset) {
        setResults([]);
        return;
      }

      for (let b = 0; b < options.count; b++) {
        const buf = new Uint32Array(options.length);
        crypto.getRandomValues(buf);
        batch.push(Array.from(buf, (v) => charset[v % charset.length]).join(""));
      }
    }

    setResults(batch);
    setCopiedIdx(null);
    const bits = calculateEntropy(options);
    // Log metadata only — never store generated secrets in history
    addHistoryEntry(
      "security",
      "password-generator",
      `${options.count}× ${options.mode === "passphrase" ? `${options.wordCount}-word passphrase` : `${options.length}-char password`} (${bits} bits)`
    );
  }, [options, addHistoryEntry]);

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        generate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [generate]);

  const applyPreset = (values: Record<string, unknown>) => {
    setOptions((prev) => ({
      ...prev,
      ...(values.mode === "password" || values.mode === "passphrase" ? { mode: values.mode } : {}),
      ...(typeof values.length === "number" ? { length: values.length } : {}),
      ...(typeof values.uppercase === "boolean" ? { uppercase: values.uppercase } : {}),
      ...(typeof values.lowercase === "boolean" ? { lowercase: values.lowercase } : {}),
      ...(typeof values.numbers === "boolean" ? { numbers: values.numbers } : {}),
      ...(typeof values.symbols === "boolean" ? { symbols: values.symbols } : {}),
      ...(typeof values.excludeAmbiguous === "boolean" ? { excludeAmbiguous: values.excludeAmbiguous } : {}),
      ...(typeof values.wordCount === "number" ? { wordCount: values.wordCount } : {}),
      ...(typeof values.separator === "string" ? { separator: values.separator } : {}),
      ...(typeof values.count === "number" ? { count: values.count } : {}),
    }));
  };

  const handleCopy = async (text: string, idx: number | "all") => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const entropy = calculateEntropy(options);
  const strength = getStrength(entropy);
  const crackTime = estimateCrackTime(entropy);

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="security"
      toolSlug="password-generator"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="security"
          toolSlug="password-generator"
          currentValues={{ ...options }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        {/* Mode & Batch Count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)]">
            {(["password", "passphrase"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setOptions((p) => ({ ...p, mode: m }))}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full capitalize transition-all cursor-pointer ${
                  options.mode === m
                    ? "bg-[var(--color-primary)] text-white shadow-[0_0_12px_rgba(244,31,35,0.35)]"
                    : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                }`}
              >
                {m === "password" ? "Random Password" : "Memorable Passphrase"}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
            <span>Batch:</span>
            {[1, 5, 10].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setOptions((p) => ({ ...p, count: c }))}
                className={`h-8 w-8 rounded-full font-mono text-xs font-semibold border transition-colors cursor-pointer ${
                  options.count === c
                    ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10"
                    : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:border-[var(--color-foreground)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Controls */}
        {options.mode === "password" ? (
          <div className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                <span>Password Length</span>
                <span className="font-mono text-[var(--color-primary)] tabular-nums">
                  {options.length}
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={64}
                value={options.length}
                onChange={(e) => setOptions((p) => ({ ...p, length: Number(e.target.value) }))}
                className="w-full cursor-pointer accent-[var(--color-primary)]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-mono text-[var(--color-muted-foreground)]">
                <span>8</span>
                <span>32</span>
                <span>64</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {([
                { key: "uppercase" as const, label: "A–Z" },
                { key: "lowercase" as const, label: "a–z" },
                { key: "numbers" as const, label: "0–9" },
                { key: "symbols" as const, label: "!@#$" },
                { key: "excludeAmbiguous" as const, label: "No 0O1lI" },
              ]).map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold hover:border-[var(--color-primary)] transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={options[opt.key]}
                    onChange={(e) => setOptions((p) => ({ ...p, [opt.key]: e.target.checked }))}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span>Word Count</span>
                <span className="font-mono text-[var(--color-primary)]">{options.wordCount}</span>
              </div>
              <input
                type="range"
                min={3}
                max={8}
                value={options.wordCount}
                onChange={(e) => setOptions((p) => ({ ...p, wordCount: Number(e.target.value) }))}
                className="w-full cursor-pointer accent-[var(--color-primary)]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                Separator
              </label>
              <select
                value={options.separator}
                onChange={(e) => setOptions((p) => ({ ...p, separator: e.target.value }))}
              >
                <option value="-">Hyphen (-)</option>
                <option value="_">Underscore (_)</option>
                <option value=".">Dot (.)</option>
                <option value=" ">Space</option>
              </select>
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={options.uppercase}
                  onChange={(e) => setOptions((p) => ({ ...p, uppercase: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                Capitalize words
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={options.numbers}
                  onChange={(e) => setOptions((p) => ({ ...p, numbers: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                Append number
              </label>
            </div>
          </div>
        )}

        {/* Strength & Entropy Meter */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-foreground)]">
              <ShieldCheck size={15} style={{ color: strength.color }} weight="fill" />
              {strength.label}
            </span>
            <span className="font-mono text-[var(--color-muted-foreground)] tabular-nums">
              {entropy} bits entropy · Crack time: <strong className="text-[var(--color-foreground)]">{crackTime}</strong>
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-muted)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${strength.percent}%`, backgroundColor: strength.color }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={generate} className="btn-primary flex-1 sm:flex-none">
            <ArrowsClockwise size={16} weight="bold" />
            Generate (⌘↵)
          </button>
          {results.length > 1 && (
            <button
              type="button"
              onClick={() => handleCopy(results.join("\n"), "all")}
              className="btn-secondary"
            >
              {copiedIdx === "all" ? <Check size={15} weight="bold" /> : <Copy size={15} />}
              {copiedIdx === "all" ? "Copied all" : `Copy all (${results.length})`}
            </button>
          )}
        </div>

        {/* Generated Outputs */}
        {results.length > 0 && (
          <div className="space-y-2">
            {results.map((val, idx) => (
              <div
                key={`${idx}-${val.slice(0, 6)}`}
                className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
              >
                <span className="flex-1 font-mono text-sm sm:text-base break-all text-[var(--color-foreground)] select-all">
                  {val}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(val, idx)}
                  aria-label="Copy password"
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-[var(--color-border)] text-xs font-semibold hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] cursor-pointer shrink-0"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check size={13} weight="bold" className="text-[var(--color-success)]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={13} />
                      Copy
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-[var(--color-muted-foreground)]">
          Generated locally using <code className="font-mono">crypto.getRandomValues()</code>. Secrets are never saved to history or sent anywhere.
        </p>
      </div>
    </ToolLayout>
  );
}
