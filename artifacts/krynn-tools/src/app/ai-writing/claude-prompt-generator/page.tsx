import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Pen, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'claude-prompt-generator' && t.categorySlug === 'ai-writing')!;

export default function ClaudePromptGeneratorPage() {
  const [instructions, setInstructions] = useState('Refactor the input TypeScript code to use clean functional components and custom hooks.');
  const [context, setContext] = useState('Targeting React 18, Vite, and Tailwind CSS.');
  const [copied, setCopied] = useState(false);

  const promptOutput = useMemo(() => {
    return `<system>\nYou are a Lead Staff Engineer expert in Anthropic Claude 3.5 Sonnet prompt optimization.\n</system>\n\n<context>\n${context}\n</context>\n\n<instructions>\n${instructions}\n</instructions>\n\n<output_format>\nProvide clean, production-ready code with explanations.\n</output_format>`;
  }, [instructions, context]);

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
      toolSlug="claude-prompt-generator"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Pen size={16} className="text-primary" />
            System Instructions & Task Directive
          </label>
          <textarea
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            rows={3}
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Background Context & Rules</label>
          <input
            type="text"
            value={context}
            onChange={e => setContext(e.target.value)}
            className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated XML Claude 3.5 Prompt</span>
            <button
              onClick={copyPrompt}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Prompt!' : 'Copy XML Prompt'}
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
