import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Sparkle, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'chatgpt-prompt-generator' && t.categorySlug === 'ai-writing')!;

const ROLES = [
  'Senior Software Engineer & Tech Architect',
  'Expert Copywriter & Marketing Strategist',
  'SEO Specialist & Technical Content Writer',
  'Executive Business Consultant',
  'Data Scientist & Analytics Expert',
];

export default function ChatGptPromptGeneratorPage() {
  const [role, setRole] = useState(ROLES[0]);
  const [task, setTask] = useState('Write an in-depth, step-by-step tutorial on building a high-performance web app with Vite and TypeScript.');
  const [format, setFormat] = useState('Markdown with headings, code blocks, and bullet points');
  const [copied, setCopied] = useState(false);

  const promptOutput = useMemo(() => {
    return `Act as a ${role}.\n\nTask:\n${task}\n\nRequirements:\n- Output format: ${format}\n- Provide actionable, expert-level detail.\n- Include code examples and best practices where applicable.`;
  }, [role, task, format]);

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
        { name: 'Midjourney Prompt Generator', slug: 'midjourney-prompt-generator', categorySlug: 'ai-writing' },
        { name: 'Claude Prompt Generator', slug: 'claude-prompt-generator', categorySlug: 'ai-writing' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="ai-writing"
      toolSlug="chatgpt-prompt-generator"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkle size={16} className="text-amber-400" />
            Select AI Role / Persona
          </label>
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="w-full text-xs p-3.5 rounded-xl border border-border bg-card text-foreground"
          >
            {ROLES.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Task / Topic Instructions</label>
          <textarea
            value={task}
            onChange={e => setTask(e.target.value)}
            rows={4}
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">Output Format Guidelines</label>
          <input
            type="text"
            value={format}
            onChange={e => setFormat(e.target.value)}
            className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated ChatGPT System Prompt</span>
            <button
              onClick={copyPrompt}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Prompt!' : 'Copy Prompt'}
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
