import { useState, useMemo, useCallback, useEffect } from "react";
import { ToolLayout, type CompleteGuideSection } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { Copy, Check, DownloadSimple, Trash } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
  completeGuide?: CompleteGuideSection[];
}

type IndentMode = 2 | 4 | "tab";

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "2 spaces · sorted", values: { indent: 2, sortKeys: true } },
  { label: "4 spaces", values: { indent: 4, sortKeys: false } },
  { label: "Tab indented", values: { indent: "tab", sortKeys: false } },
];

const SAMPLE_JSON = JSON.stringify(
  {
    service: "krynn-tools",
    version: 2,
    features: ["local-execution", "presets", "focus-mode"],
    meta: { private: true, accountsRequired: false },
  },
  null,
  2
);

function sortObjectKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortObjectKeys);
  if (val !== null && typeof val === "object") {
    return Object.keys(val as Record<string, unknown>)
      .sort((a, b) => a.localeCompare(b))
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys((val as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return val;
}

function measureJson(val: unknown): { keys: number; depth: number } {
  let keys = 0;
  function walk(node: unknown, d: number): number {
    if (Array.isArray(node)) {
      return node.reduce<number>((max, item) => Math.max(max, walk(item, d + 1)), d);
    }
    if (node !== null && typeof node === "object") {
      const entries = Object.values(node as Record<string, unknown>);
      keys += entries.length;
      return entries.reduce<number>((max, item) => Math.max(max, walk(item, d + 1)), d);
    }
    return d;
  }
  return { keys, depth: walk(val, 0) };
}

export default function JsonFormatterTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
  completeGuide,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indent, setIndent] = useState<IndentMode>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [copied, setCopied] = useState(false);

  const liveValidation = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const parsed = JSON.parse(input);
      const { keys, depth } = measureJson(parsed);
      return { valid: true as const, parsed, keys, depth };
    } catch (e) {
      return {
        valid: false as const,
        message: e instanceof Error ? e.message : "Invalid JSON",
      };
    }
  }, [input]);

  const getIndentString = useCallback(
    () => (indent === "tab" ? "\t" : " ".repeat(indent)),
    [indent]
  );

  const applyPreset = (values: Record<string, unknown>) => {
    if (values.indent === 2 || values.indent === 4 || values.indent === "tab") {
      setIndent(values.indent);
    }
    if (typeof values.sortKeys === "boolean") {
      setSortKeys(values.sortKeys);
    }
  };

  const handleFormat = useCallback(() => {
    setError("");
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const data = sortKeys ? sortObjectKeys(parsed) : parsed;
      const result = JSON.stringify(data, null, getIndentString());
      setOutput(result);
      const lines = result.split("\n").length;
      addHistoryEntry(
        "dev",
        "json-formatter",
        `Formatted ${lines} lines${sortKeys ? " (keys sorted)" : ""}`
      );
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  }, [input, sortKeys, getIndentString, addHistoryEntry]);

  const handleMinify = () => {
    setError("");
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const data = sortKeys ? sortObjectKeys(parsed) : parsed;
      const result = JSON.stringify(data);
      setOutput(result);
      addHistoryEntry("dev", "json-formatter", `Minified JSON (${result.length} chars)`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  const handleEscape = () => {
    setError("");
    if (!input.trim()) return;
    setOutput(JSON.stringify(input));
  };

  const handleUnescape = () => {
    setError("");
    if (!input.trim()) return;
    try {
      const unescaped = JSON.parse(input);
      if (typeof unescaped === "string") {
        setOutput(unescaped);
      } else {
        setOutput(JSON.stringify(unescaped, null, getIndentString()));
      }
    } catch {
      setError("Input is not a valid JSON-escaped string.");
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && input.trim()) {
        e.preventDefault();
        handleFormat();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input, handleFormat]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "formatted.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const outputLines = output ? output.split("\n").length : 0;
  const outputBytes = output ? new Blob([output]).size : 0;

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="dev"
      toolSlug="json-formatter"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
      completeGuide={completeGuide}
    >
      <div className="space-y-5">
        <ToolPresetBar
          categorySlug="dev"
          toolSlug="json-formatter"
          currentValues={{ indent, sortKeys }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        {/* Options bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--color-muted-foreground)] mr-1">
              Indent:
            </span>
            {([2, 4, "tab"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setIndent(v)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                  indent === v
                    ? "bg-[var(--color-foreground)] text-[var(--color-background)] border-[var(--color-foreground)]"
                    : "bg-[var(--color-background)] text-[var(--color-muted-foreground)] border-[var(--color-border)] hover:text-[var(--color-foreground)]"
                }`}
              >
                {v === "tab" ? "Tab" : `${v} spaces`}
              </button>
            ))}

            <label className="ml-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--color-foreground)] cursor-pointer">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(e) => setSortKeys(e.target.checked)}
                className="accent-[var(--color-primary)]"
              />
              Sort keys A–Z
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setInput(SAMPLE_JSON);
                setError("");
              }}
              className="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
            >
              Load sample
            </button>
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  setOutput("");
                  setError("");
                }}
                className="inline-flex items-center gap-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] cursor-pointer"
              >
                <Trash size={12} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Input */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--color-muted-foreground)]">Input JSON</span>
            {liveValidation && (
              <span
                className={`font-mono tabular-nums ${
                  liveValidation.valid
                    ? "text-[var(--color-success)]"
                    : "text-[var(--color-destructive)]"
                }`}
              >
                {liveValidation.valid
                  ? `Valid · ${liveValidation.keys} keys · depth ${liveValidation.depth}`
                  : "Syntax error"}
              </span>
            )}
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"name": "Krynn", "local": true}'
            spellCheck={false}
            className="w-full h-56 font-mono text-sm resize-y"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleFormat} className="btn-primary">
            Format (⌘↵)
          </button>
          <button type="button" onClick={handleMinify} className="btn-secondary">
            Minify
          </button>
          <button type="button" onClick={handleEscape} className="btn-secondary">
            Escape
          </button>
          <button type="button" onClick={handleUnescape} className="btn-secondary">
            Unescape
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-[var(--color-destructive)] bg-[var(--color-destructive)]/5 px-4 py-3 font-mono text-xs text-[var(--color-destructive)]">
            {error}
          </div>
        )}

        {/* Output */}
        {output && (
          <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                Output · {outputLines} lines · {outputBytes} bytes
              </span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleCopy} className="btn-secondary py-1.5 px-3 text-xs min-h-[34px]">
                  {copied ? <Check size={13} weight="bold" /> : <Copy size={13} />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button type="button" onClick={handleDownload} className="btn-secondary py-1.5 px-3 text-xs min-h-[34px]">
                  <DownloadSimple size={13} />
                  Download .json
                </button>
              </div>
            </div>
            <pre className="max-h-96 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-xs sm:text-sm text-[var(--color-foreground)] custom-scrollbar">
              {output}
            </pre>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export type { Props as JsonFormatterToolProps };
