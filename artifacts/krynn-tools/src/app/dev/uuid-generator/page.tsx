import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Key, Copy, Check, ArrowsClockwise } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'uuid-generator' && t.categorySlug === 'dev')!;

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function UuidGeneratorPage() {
  const [count, setCount] = useState(5);
  const [refreshKey, setRefreshKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const uuids = useMemo(() => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(generateUuidV4());
    }
    return list;
  }, [count, refreshKey]);

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title={tool.name}
      subtitle={tool.description}
      howToUse={tool.prerender?.steps || []}
      faq={tool.prerender?.faqs || []}
      relatedTools={[
        { name: 'JSON Formatter', slug: 'json-formatter', categorySlug: 'dev' },
        { name: 'JWT Decoder', slug: 'jwt-decoder', categorySlug: 'dev' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="dev"
      toolSlug="uuid-generator"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3">
            <Key size={24} className="text-primary" />
            <div>
              <div className="font-semibold text-sm text-foreground">RFC 4122 Compliant UUID v4</div>
              <div className="text-xs text-muted-foreground">Cryptographically Secure Random Identifiers</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={count}
              onChange={e => setCount(Number(e.target.value))}
              className="text-xs p-2 rounded-lg border border-border bg-muted text-foreground"
            >
              <option value={1}>1 UUID</option>
              <option value={5}>5 UUIDs</option>
              <option value={10}>10 UUIDs</option>
              <option value={20}>20 UUIDs</option>
            </select>
            <button
              onClick={() => setRefreshKey(k => k + 1)}
              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              title="Regenerate UUIDs"
            >
              <ArrowsClockwise size={18} />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated UUID Strings</span>
            <button
              onClick={copyAll}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied List!' : 'Copy All UUIDs'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground leading-relaxed overflow-x-auto">
            {uuids.join('\n')}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
