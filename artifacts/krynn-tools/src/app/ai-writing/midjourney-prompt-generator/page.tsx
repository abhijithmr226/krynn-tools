import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Palette, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'midjourney-prompt-generator' && t.categorySlug === 'ai-writing')!;

export default function MidjourneyPromptGeneratorPage() {
  const [subject, setSubject] = useState('Cyberpunk neon samurai standing under rain in futuristic Tokyo');
  const [style, setStyle] = useState('Photorealistic, Unreal Engine 5 render, 8k resolution');
  const [aspectRatio, setAspectRatio] = useState('--ar 16:9');
  const [version, setVersion] = useState('--v 6.0');
  const [copied, setCopied] = useState(false);

  const promptOutput = useMemo(() => {
    return `/imagine prompt: ${subject}, ${style}, cinematic lighting, highly detailed ${aspectRatio} ${version}`;
  }, [subject, style, aspectRatio, version]);

  const copyPrompt = () => {
    navigator.clipboard.writeText(promptOutput);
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
        { name: 'ChatGPT Prompt Generator', slug: 'chatgpt-prompt-generator', categorySlug: 'ai-writing' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="ai-writing"
      toolSlug="midjourney-prompt-generator"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Palette size={16} className="text-primary" />
            Subject & Scene Description
          </label>
          <input
            type="text"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="w-full text-xs p-3.5 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Artistic Style & Details</label>
          <input
            type="text"
            value={style}
            onChange={e => setStyle(e.target.value)}
            className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Aspect Ratio</label>
            <select
              value={aspectRatio}
              onChange={e => setAspectRatio(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
            >
              <option value="--ar 16:9">16:9 (Landscape / Widescreen)</option>
              <option value="--ar 1:1">1:1 (Square)</option>
              <option value="--ar 9:16">9:16 (Mobile / Portrait)</option>
              <option value="--ar 4:3">4:3 (Standard)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Midjourney Version</label>
            <select
              value={version}
              onChange={e => setVersion(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
            >
              <option value="--v 6.0">v 6.0 (Latest Standard)</option>
              <option value="--niji 6">Niji v6 (Anime Style)</option>
              <option value="--v 5.2">v 5.2 (Classic Photorealism)</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated Midjourney Prompt</span>
            <button
              onClick={copyPrompt}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Midjourney Prompt'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
            {promptOutput}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
