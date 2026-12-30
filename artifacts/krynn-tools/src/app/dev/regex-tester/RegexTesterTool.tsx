import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { Copy, Check } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

interface MatchResult {
  text: string;
  index: number;
  groups: string[];
}

type FlagKey = "g" | "i" | "m" | "s" | "u";

const PATTERN_LIBRARY: Array<{ label: string; pattern: string; sample: string }> = [
  { label: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", sample: "Contact hello@krynntools.online or support@example.org today." },
  { label: "URL", pattern: "https?:\\/\\/[^\\s/$.?#].[^\\s]*", sample: "Visit https://krynntools.online/dev or http://localhost:3000/test." },
  { label: "IPv4", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", sample: "Servers: 192.168.1.1, 10.0.0.42, and invalid 999.999.1." },
  { label: "Hex Color", pattern: "#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\\b", sample: "Tokens: #E8100A, #09090B, #fff, and #FAFAFA." },
  { label: "ISO Date", pattern: "\\b\\d{4}-\\d{2}-\\d{2}\\b", sample: "Releases: 2026-01-15, 2026-06-30, and 2026-12-29." },
  { label: "UUID", pattern: "\\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\\b", sample: "ID: 550e8400-e29b-41d4-a716-446655440000" },
];

export default function RegexTesterTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState<Record<FlagKey, boolean>>({
    g: true,
    i: false,
    m: false,
    s: false,
    u: false,
  });
  const [testString, setTestString] = useState("");
  const [replacement, setReplacement] = useState("");
  const [mode, setMode] = useState<"match" | "replace">("match");
  const [copied, setCopied] = useState(false);

  const flagString = useMemo(
    () =>
      (Object.keys(flags) as FlagKey[])
        .filter((k) => flags[k])
        .join(""),
    [flags]
  );

  const { matches, replacedText, regexError } = useMemo(() => {
    if (!pattern) return { matches: [] as MatchResult[], replacedText: testString, regexError: "" };
    try {
      const regex = new RegExp(pattern, flagString);
      const results: MatchResult[] = [];
      if (testString) {
        if (flags.g) {
          let m: RegExpExecArray | null;
          let safety = 0;
          while ((m = regex.exec(testString)) !== null && safety < 5000) {
            results.push({
              text: m[0],
              index: m.index,
              groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
            });
            if (m[0].length === 0) regex.lastIndex++;
            safety++;
          }
        } else {
          const m = regex.exec(testString);
          if (m) {
            results.push({
              text: m[0],
              index: m.index,
              groups: m.slice(1).map((g) => (g === undefined ? "" : g)),
            });
          }
        }
      }
      const replaced = testString ? testString.replace(new RegExp(pattern, flagString), replacement) : "";
      return { matches: results, replacedText: replaced, regexError: "" };
    } catch (e) {
      return {
        matches: [] as MatchResult[],
        replacedText: "",
        regexError: e instanceof Error ? e.message : "Invalid regular expression pattern.",
      };
    }
  }, [pattern, flagString, testString, flags.g, replacement]);

  const highlightedText = useMemo(() => {
    if (!matches.length || !testString) return null;
    const sorted = [...matches].sort((a, b) => a.index - b.index);
    const parts: Array<{ text: string; highlight: boolean }> = [];
    let lastEnd = 0;
    for (const m of sorted) {
      if (m.index < lastEnd) continue;
      if (m.index > lastEnd) {
        parts.push({ text: testString.slice(lastEnd, m.index), highlight: false });
      }
      parts.push({ text: m.text, highlight: true });
      lastEnd = m.index + m.text.length;
    }
    if (lastEnd < testString.length) {
      parts.push({ text: testString.slice(lastEnd), highlight: false });
    }
    return parts;
  }, [matches, testString]);

  const applyPreset = (values: Record<string, unknown>) => {
    if (typeof values.pattern === "string") setPattern(values.pattern);
    if (typeof values.replacement === "string") setReplacement(values.replacement);
    if (values.flags && typeof values.flags === "object") {
      setFlags((prev) => ({ ...prev, ...(values.flags as Partial<Record<FlagKey, boolean>>) }));
    }
  };

  const insertLibraryPattern = (item: (typeof PATTERN_LIBRARY)[number]) => {
    setPattern(item.pattern);
    if (!testString) setTestString(item.sample);
    addHistoryEntry("dev", "regex-tester", `Loaded ${item.label} pattern`);
  };

  const copyOutput = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="dev"
      toolSlug="regex-tester"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-5">
        <ToolPresetBar
          categorySlug="dev"
          toolSlug="regex-tester"
          currentValues={{ pattern, flags, replacement }}
          onApply={applyPreset}
        />

        {/* Quick Pattern Library */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[var(--color-muted-foreground)] mr-1">
            Library:
          </span>
          {PATTERN_LIBRARY.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => insertLibraryPattern(item)}
              className="px-2.5 py-1 text-xs rounded-md border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:border-[var(--color-foreground)] hover:text-[var(--color-foreground)] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Pattern Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-medium text-[var(--color-muted-foreground)]">
              Pattern
            </label>
            {pattern && !regexError && (
              <span className="font-mono text-[var(--color-foreground)] tabular-nums">
                {matches.length} {matches.length === 1 ? "match" : "matches"}
              </span>
            )}
          </div>
          <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 focus-within:border-[var(--color-foreground)]">
            <span className="font-mono text-sm text-[var(--color-muted-foreground)] select-none">/</span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. (\w+)@(\w+\.\w+)"
              className="flex-1 bg-transparent border-0 px-2 font-mono text-sm text-[var(--color-foreground)] focus:outline-none focus:ring-0"
              style={{ border: "none", boxShadow: "none", background: "transparent" }}
            />
            <span className="font-mono text-sm text-[var(--color-primary)] select-none">/{flagString}</span>
          </div>
        </div>

        {/* Flags + Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            {(
              [
                ["g", "global"],
                ["i", "ignore case"],
                ["m", "multiline"],
                ["s", "dotAll"],
                ["u", "unicode"],
              ] as Array<[FlagKey, string]>
            ).map(([flag, desc]) => (
              <label key={flag} className="inline-flex items-center gap-1.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={flags[flag]}
                  onChange={() => setFlags((prev) => ({ ...prev, [flag]: !prev[flag] }))}
                  className="accent-[var(--color-primary)] cursor-pointer"
                />
                <span className="font-mono font-semibold text-[var(--color-foreground)]">{flag}</span>
                <span className="text-[var(--color-muted-foreground)] hidden sm:inline">{desc}</span>
              </label>
            ))}
          </div>

          <div className="inline-flex p-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]">
            <button
              type="button"
              onClick={() => setMode("match")}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                mode === "match"
                  ? "bg-[var(--color-surface)] text-[var(--color-foreground)]"
                  : "text-[var(--color-muted-foreground)]"
              }`}
            >
              Match
            </button>
            <button
              type="button"
              onClick={() => setMode("replace")}
              className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                mode === "replace"
                  ? "bg-[var(--color-surface)] text-[var(--color-foreground)]"
                  : "text-[var(--color-muted-foreground)]"
              }`}
            >
              Replace
            </button>
          </div>
        </div>

        {/* Test string */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
            Test string
          </label>
          <textarea
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            placeholder="Paste text to test against your regular expression…"
            className="w-full h-36 font-mono text-sm resize-y"
          />
        </div>

        {mode === "replace" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
              Replacement (supports $1, $2 capture groups)
            </label>
            <input
              type="text"
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="e.g. [$1]"
              className="font-mono text-sm"
            />
          </div>
        )}

        {regexError && (
          <div className="rounded-lg border border-[var(--color-destructive)] bg-[var(--color-destructive)]/5 px-4 py-3 font-mono text-xs text-[var(--color-destructive)]">
            {regexError}
          </div>
        )}

        {pattern && testString && !regexError && mode === "replace" && (
          <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-muted-foreground)]">
                Replaced output
              </span>
              <button
                type="button"
                onClick={() => copyOutput(replacedText)}
                className="inline-flex items-center gap-1 text-[var(--color-foreground)] hover:text-[var(--color-primary)] cursor-pointer"
              >
                {copied ? <Check size={13} weight="bold" /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-sm text-[var(--color-foreground)] whitespace-pre-wrap break-words">
              {replacedText}
            </pre>
          </div>
        )}

        {pattern && testString && !regexError && mode === "match" && (
          <div className="space-y-4 pt-2 border-t border-[var(--color-border)]">
            {highlightedText && (
              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                <p className="text-xs font-medium text-[var(--color-muted-foreground)] mb-2">
                  Highlighted preview
                </p>
                <pre className="font-mono text-sm text-[var(--color-foreground)] whitespace-pre-wrap break-words">
                  {highlightedText.map((part, i) =>
                    part.highlight ? (
                      <mark
                        key={i}
                        className="rounded bg-[var(--color-primary)]/15 text-[var(--color-primary)] px-0.5"
                      >
                        {part.text}
                      </mark>
                    ) : (
                      <span key={i}>{part.text}</span>
                    )
                  )}
                </pre>
              </div>
            )}

            {matches.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--color-muted)] text-[var(--color-muted-foreground)]">
                    <tr>
                      <th className="px-3 py-2 font-medium">#</th>
                      <th className="px-3 py-2 font-medium">Match</th>
                      <th className="px-3 py-2 font-medium">Index</th>
                      <th className="px-3 py-2 font-medium">Groups</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-background)]">
                    {matches.slice(0, 50).map((m, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 font-mono text-[var(--color-muted-foreground)] tabular-nums">
                          {i + 1}
                        </td>
                        <td className="px-3 py-2 font-mono text-[var(--color-primary)] break-all">
                          {m.text}
                        </td>
                        <td className="px-3 py-2 font-mono text-[var(--color-muted-foreground)] tabular-nums">
                          {m.index}
                        </td>
                        <td className="px-3 py-2 font-mono text-[var(--color-foreground)]">
                          {m.groups.length > 0 ? m.groups.join(" · ") : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
