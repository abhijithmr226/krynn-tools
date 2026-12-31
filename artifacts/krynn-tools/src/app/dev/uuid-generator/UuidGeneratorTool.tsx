import { useState } from "react";
import { ToolLayout } from "@/components/ToolLayout";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

function safeGenerateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

async function safeCopyText(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // fall through to textarea fallback
    }
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
}

export default function UuidGeneratorTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const [count, setCount] = useState(1);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const generateUuids = () => {
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
      result.push(safeGenerateUuidV4());
    }
    setUuids(result);
    setCopiedIdx(null);
    setCopiedAll(false);
  };

  const copyUuid = async (uuid: string, idx: number) => {
    await safeCopyText(uuid);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const copyAll = async () => {
    await safeCopyText(uuids.join("\n"));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[140px]">
            <label className="mb-2 block text-sm font-medium text-[var(--color-foreground)]">
              Count (1–100)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const v = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                setCount(v);
              }}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm text-[var(--color-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="mb-2 block text-sm font-medium text-[var(--color-foreground)]">
              Version
            </label>
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2.5 text-sm text-[var(--color-muted-foreground)]">
              v4 (Random)
            </div>
          </div>
          <button
            onClick={generateUuids}
            className="btn-primary px-8 py-2.5 font-semibold cursor-pointer"
          >
            Generate
          </button>
          {uuids.length > 0 && (
            <button
              onClick={copyAll}
              className="btn-secondary px-6 py-2.5 font-semibold cursor-pointer"
            >
              {copiedAll ? "Copied All!" : "Copy All"}
            </button>
          )}
        </div>

        {uuids.length > 0 && (
          <div className="mt-6 space-y-2">
            {uuids.map((uuid, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
              >
                <code className="font-mono text-sm text-[var(--color-foreground)] select-all">
                  {uuid}
                </code>
                <button
                  onClick={() => copyUuid(uuid, idx)}
                  className="ml-4 shrink-0 text-sm font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
                >
                  {copiedIdx === idx ? "Copied!" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
