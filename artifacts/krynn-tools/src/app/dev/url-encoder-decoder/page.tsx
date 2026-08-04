import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Link, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'url-encoder-decoder' && t.categorySlug === 'dev')!;

const SAMPLE_TEXT = 'https://www.krynntools.online/search?q=free online tools & category=pdf';

export default function UrlEncoderDecoderPage() {
  const [input, setInput] = useState(SAMPLE_TEXT);
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input) return '';
    try {
      if (mode === 'encode') {
        return encodeURIComponent(input);
      }
      return decodeURIComponent(input);
    } catch (e: any) {
      return `Error decoding string: ${e.message}`;
    }
  }, [input, mode]);

  const copyResult = () => {
    navigator.clipboard.writeText(result);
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
        { name: 'Base64 Encoder', slug: 'base64-encoder', categorySlug: 'dev' },
        { name: 'cURL Converter', slug: 'curl-converter', categorySlug: 'dev' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="dev"
      toolSlug="url-encoder-decoder"
    >
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Link size={16} className="text-primary" />
              URL String Input
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setMode('encode')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${mode === 'encode' ? 'bg-primary text-white border-primary' : 'bg-muted border-border text-foreground'}`}
              >
                Encode URL
              </button>
              <button
                onClick={() => setMode('decode')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${mode === 'decode' ? 'bg-primary text-white border-primary' : 'bg-muted border-border text-foreground'}`}
              >
                Decode URL
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={4}
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">{mode === 'encode' ? 'Encoded Result' : 'Decoded Result'}</span>
            <button
              onClick={copyResult}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Result!' : 'Copy Result'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto break-all leading-relaxed">
            {result}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
