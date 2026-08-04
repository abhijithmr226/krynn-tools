import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Copy, Check, Palette, Sparkle } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'gradient-generator' && t.categorySlug === 'design')!;

const PRESETS = [
  { name: 'Aurora', color1: '#6366f1', color2: '#a855f7', angle: 135 },
  { name: 'Sunset', color1: '#ff512f', color2: '#dd2476', angle: 45 },
  { name: 'Ocean', color1: '#2b5876', color2: '#4e4376', angle: 90 },
  { name: 'Neon', color1: '#00f2fe', color2: '#4facfe', angle: 120 },
  { name: 'Emerald', color1: '#11998e', color2: '#38ef7d', angle: 135 },
];

export default function GradientGeneratorPage() {
  const [color1, setColor1] = useState('#6366f1');
  const [color2, setColor2] = useState('#a855f7');
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [copied, setCopied] = useState(false);

  const cssSnippet = useMemo(() => {
    if (type === 'linear') {
      return `background: linear-gradient(${angle}deg, ${color1}, ${color2});`;
    }
    return `background: radial-gradient(circle at center, ${color1}, ${color2});`;
  }, [type, color1, color2, angle]);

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
        { name: 'Color Palette Generator', slug: 'color-palette', categorySlug: 'design' },
        { name: 'Box Shadow Generator', slug: 'box-shadow', categorySlug: 'design' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="design"
      toolSlug="gradient-generator"
    >
      <div className="space-y-6">
        {/* Preview Container */}
        <div
          className="h-64 sm:h-80 w-full rounded-2xl border border-border shadow-inner transition-all duration-300 flex items-center justify-center relative overflow-hidden"
          style={{ background: type === 'linear' ? `linear-gradient(${angle}deg, ${color1}, ${color2})` : `radial-gradient(circle at center, ${color1}, ${color2})` }}
        >
          <div className="bg-black/30 backdrop-blur-md px-6 py-3 rounded-full text-white font-mono text-xs shadow-lg border border-white/20">
            {cssSnippet}
          </div>
        </div>

        {/* Preset Selector */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <Sparkle size={14} className="text-amber-400" />
            Designer Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(p => (
              <button
                key={p.name}
                onClick={() => {
                  setColor1(p.color1);
                  setColor2(p.color2);
                  setAngle(p.angle);
                }}
                className="px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:border-primary/40 transition-all flex items-center gap-2"
              >
                <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ background: `linear-gradient(135deg, ${p.color1}, ${p.color2})` }} />
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Controls Grid */}
        <div className="grid gap-6 sm:grid-cols-2 p-6 rounded-2xl border border-border bg-card">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Gradient Type</label>
            <div className="flex gap-2">
              <button
                onClick={() => setType('linear')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${type === 'linear' ? 'bg-primary text-white border-primary' : 'bg-muted border-border text-foreground'}`}
              >
                Linear
              </button>
              <button
                onClick={() => setType('radial')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${type === 'radial' ? 'bg-primary text-white border-primary' : 'bg-muted border-border text-foreground'}`}
              >
                Radial
              </button>
            </div>
          </div>

          {type === 'linear' && (
            <div>
              <div className="flex justify-between text-sm font-semibold text-foreground mb-2">
                <span>Angle</span>
                <span className="font-mono text-xs">{angle}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={angle}
                onChange={e => setAngle(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Color Stop 1</label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={color1}
                onChange={e => setColor1(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border-0"
              />
              <input
                type="text"
                value={color1}
                onChange={e => setColor1(e.target.value)}
                className="font-mono text-xs p-2.5 rounded-xl border border-border bg-muted/50 text-foreground uppercase w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Color Stop 2</label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={color2}
                onChange={e => setColor2(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border-0"
              />
              <input
                type="text"
                value={color2}
                onChange={e => setColor2(e.target.value)}
                className="font-mono text-xs p-2.5 rounded-xl border border-border bg-muted/50 text-foreground uppercase w-full"
              />
            </div>
          </div>
        </div>

        {/* Copy Button */}
        <button
          onClick={copyCss}
          className="w-full py-3.5 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-hover transition-all shadow-md active:scale-[0.99]"
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? 'CSS Code Copied!' : 'Copy CSS Background Code'}
        </button>
      </div>
    </ToolLayout>
  );
}
