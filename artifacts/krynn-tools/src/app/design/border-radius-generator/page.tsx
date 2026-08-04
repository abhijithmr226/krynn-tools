import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Square, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'border-radius-generator' && t.categorySlug === 'design')!;

export default function BorderRadiusGeneratorPage() {
  const [topLeft, setTopLeft] = useState(30);
  const [topRight, setTopRight] = useState(70);
  const [bottomRight, setBottomRight] = useState(40);
  const [bottomLeft, setBottomLeft] = useState(60);
  const [copied, setCopied] = useState(false);

  const cssSnippet = useMemo(() => {
    return `border-radius: ${topLeft}% ${topRight}% ${bottomRight}% ${bottomLeft}%;`;
  }, [topLeft, topRight, bottomRight, bottomLeft]);

  const copyCss = () => {
    navigator.clipboard.writeText(cssSnippet);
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
        { name: 'CSS Gradient Generator', slug: 'gradient-generator', categorySlug: 'design' },
        { name: 'Glassmorphism Generator', slug: 'glassmorphism-generator', categorySlug: 'design' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="design"
      toolSlug="border-radius-generator"
    >
      <div className="space-y-6">
        {/* Visual Preview */}
        <div className="h-64 sm:h-72 w-full rounded-2xl border border-border bg-muted/40 flex items-center justify-center p-6">
          <div
            className="w-48 h-48 bg-gradient-to-br from-primary to-indigo-600 shadow-xl transition-all duration-300 flex items-center justify-center text-white font-mono text-xs text-center p-4"
            style={{ borderRadius: `${topLeft}% ${topRight}% ${bottomRight}% ${bottomLeft}%` }}
          >
            {cssSnippet}
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid gap-6 sm:grid-cols-2 p-6 rounded-2xl border border-border bg-card">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Top Left Corner</span>
              <span className="font-mono">{topLeft}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={topLeft}
              onChange={e => setTopLeft(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Top Right Corner</span>
              <span className="font-mono">{topRight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={topRight}
              onChange={e => setTopRight(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Bottom Right Corner</span>
              <span className="font-mono">{bottomRight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={bottomRight}
              onChange={e => setBottomRight(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Bottom Left Corner</span>
              <span className="font-mono">{bottomLeft}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={bottomLeft}
              onChange={e => setBottomLeft(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {/* Copy Button */}
        <button
          onClick={copyCss}
          className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-hover transition-all shadow-md"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'CSS Border Radius Copied!' : 'Copy CSS Border Radius Code'}
        </button>
      </div>
    </ToolLayout>
  );
}
