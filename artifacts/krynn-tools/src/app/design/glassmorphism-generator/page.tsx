import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Sparkle, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'glassmorphism-generator' && t.categorySlug === 'design')!;

export default function GlassmorphismGeneratorPage() {
  const [blur, setBlur] = useState(12);
  const [opacity, setOpacity] = useState(0.25);
  const [borderOpacity, setBorderOpacity] = useState(0.3);
  const [copied, setCopied] = useState(false);

  const cssSnippet = useMemo(() => {
    return `background: rgba(255, 255, 255, ${opacity});\nbackdrop-filter: blur(${blur}px);\n-webkit-backdrop-filter: blur(${blur}px);\nborder: 1px solid rgba(255, 255, 255, ${borderOpacity});`;
  }, [blur, opacity, borderOpacity]);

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
        { name: 'Border Radius Generator', slug: 'border-radius-generator', categorySlug: 'design' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="design"
      toolSlug="glassmorphism-generator"
    >
      <div className="space-y-6">
        {/* Visual Preview */}
        <div className="h-64 sm:h-72 w-full rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-6 relative overflow-hidden shadow-inner">
          <div className="absolute w-32 h-32 rounded-full bg-amber-400/40 top-4 left-6 blur-xl" />
          <div className="absolute w-40 h-40 rounded-full bg-cyan-400/40 bottom-4 right-6 blur-xl" />
          
          <div
            className="w-full max-w-sm p-6 rounded-2xl text-white shadow-2xl relative z-10 space-y-2 transition-all duration-300"
            style={{
              background: `rgba(255, 255, 255, ${opacity})`,
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              border: `1px solid rgba(255, 255, 255, ${borderOpacity})`,
            }}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <Sparkle size={18} className="text-amber-300" />
              Glassmorphism Card
            </div>
            <p className="text-xs opacity-80 leading-relaxed">
              Frosted glass effect rendered dynamically with CSS backdrop-filter.
            </p>
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid gap-6 sm:grid-cols-3 p-6 rounded-2xl border border-border bg-card">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Backdrop Blur</span>
              <span className="font-mono">{blur}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              value={blur}
              onChange={e => setBlur(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Glass Opacity</span>
              <span className="font-mono">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={opacity}
              onChange={e => setOpacity(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Border Opacity</span>
              <span className="font-mono">{Math.round(borderOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={borderOpacity}
              onChange={e => setBorderOpacity(Number(e.target.value))}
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
          {copied ? 'CSS Glassmorphism Code Copied!' : 'Copy Glassmorphism CSS Code'}
        </button>
      </div>
    </ToolLayout>
  );
}
