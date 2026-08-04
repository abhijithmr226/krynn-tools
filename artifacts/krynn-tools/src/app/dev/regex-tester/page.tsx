import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { MagnifyingGlass, Check, Copy, Warning } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'regex-tester' && t.categorySlug === 'dev')!;

const SAMPLE_PATTERN = '([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})';
const SAMPLE_TEXT = 'Contact our support team at hello@krynntools.online or sales@example.com for inquiries.';

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState(SAMPLE_PATTERN);
  const [testText, setTestText] = useState(SAMPLE_TEXT);
  const [flags, setFlags] = useState({ g: true, i: true, m: false });
  const [copied, setCopied] = useState(false);

  const flagStr = useMemo(() => {
    let res = '';
    if (flags.g) res += 'g';
    if (flags.i) res += 'i';
    if (flags.m) res += 'm';
    return res;
  }, [flags]);

  const evaluation = useMemo(() => {
    if (!pattern.trim()) return { matches: [], error: null };
    try {
      const regex = new RegExp(pattern, flagStr);
      const matches: Array<{ match: string; index: number; groups: string[] }> = [];

      if (flags.g) {
        let match;
        while ((match = regex.exec(testText)) !== null) {
          matches.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          if (match.index === regex.lastIndex) regex.lastIndex++;
        }
      } else {
        const match = regex.exec(testText);
        if (match) {
          matches.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1),
          });
        }
      }

      return { matches, error: null };
    } catch (err: any) {
      return { matches: [], error: err.message || 'Invalid Regular Expression pattern.' };
    }
  }, [pattern, flagStr, testText, flags.g]);

  const copyPattern = () => {
    navigator.clipboard.writeText(`/${pattern}/${flagStr}`);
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
        { name: 'cURL Converter', slug: 'curl-converter', categorySlug: 'dev' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="dev"
      toolSlug="regex-tester"
    >
      <div className="space-y-6">
        {/* Pattern & Flags Input */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <MagnifyingGlass size={16} className="text-primary" />
              Regular Expression Pattern
            </label>
            <button
              onClick={copyPattern}
              className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Pattern' : 'Copy Pattern'}
            </button>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-sm">/</span>
              <input
                type="text"
                value={pattern}
                onChange={e => setPattern(e.target.value)}
                placeholder="([a-z]+)"
                className="w-full font-mono text-sm pl-7 pr-7 py-3 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-sm">/</span>
            </div>
            <div className="flex items-center gap-2 bg-card px-3 rounded-xl border border-border">
              <label className="text-xs font-mono cursor-pointer flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={flags.g}
                  onChange={e => setFlags({ ...flags, g: e.target.checked })}
                  className="rounded accent-primary"
                /> g
              </label>
              <label className="text-xs font-mono cursor-pointer flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={flags.i}
                  onChange={e => setFlags({ ...flags, i: e.target.checked })}
                  className="rounded accent-primary"
                /> i
              </label>
              <label className="text-xs font-mono cursor-pointer flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={flags.m}
                  onChange={e => setFlags({ ...flags, m: e.target.checked })}
                  className="rounded accent-primary"
                /> m
              </label>
            </div>
          </div>
        </div>

        {/* Test Text Field */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Test String</label>
          <textarea
            value={testText}
            onChange={e => setTestText(e.target.value)}
            rows={4}
            placeholder="Enter text to test regex against..."
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>

        {/* Results */}
        {evaluation.error ? (
          <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm flex items-center gap-3">
            <Warning size={20} className="shrink-0" />
            <p>{evaluation.error}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <span className="text-sm font-semibold text-foreground">Matches Found</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                {evaluation.matches.length} {evaluation.matches.length === 1 ? 'match' : 'matches'}
              </span>
            </div>

            {evaluation.matches.length > 0 && (
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Full Match</th>
                      <th className="p-3">Index</th>
                      <th className="p-3">Capture Groups</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {evaluation.matches.map((m, idx) => (
                      <tr key={idx} className="hover:bg-muted/30">
                        <td className="p-3 text-muted-foreground">{idx + 1}</td>
                        <td className="p-3 font-semibold text-primary">{m.match}</td>
                        <td className="p-3 text-muted-foreground">{m.index}</td>
                        <td className="p-3 text-muted-foreground">
                          {m.groups.length > 0 ? m.groups.map((g, gi) => `$${gi + 1}: ${g}`).join(', ') : 'None'}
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
