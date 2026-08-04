import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { FileText, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'robots-txt-generator' && t.categorySlug === 'seo')!;

export default function RobotsTxtGeneratorPage() {
  const [sitemapUrl, setSitemapUrl] = useState('https://www.krynntools.online/sitemap.xml');
  const [disallowAdmin, setDisallowAdmin] = useState(true);
  const [blockAiScrapers, setBlockAiScrapers] = useState(false);
  const [copied, setCopied] = useState(false);

  const robotsOutput = useMemo(() => {
    let res = `User-agent: *\nAllow: /\n`;
    if (disallowAdmin) {
      res += `Disallow: /admin/\nDisallow: /api/\n`;
    }
    if (blockAiScrapers) {
      res += `\n# Block AI Scrapers\nUser-agent: GPTBot\nDisallow: /\nUser-agent: ChatGPT-User\nDisallow: /\nUser-agent: ClaudeBot\nDisallow: /\nUser-agent: PerplexityBot\nDisallow: /\n`;
    }
    if (sitemapUrl) {
      res += `\nSitemap: ${sitemapUrl}\n`;
    }
    return res;
  }, [sitemapUrl, disallowAdmin, blockAiScrapers]);

  const copyRobots = () => {
    navigator.clipboard.writeText(robotsOutput);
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
        { name: 'Meta Tag Generator', slug: 'meta-tag-generator', categorySlug: 'seo' },
        { name: 'JSON-LD Schema Generator', slug: 'schema-generator', categorySlug: 'seo' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="seo"
      toolSlug="robots-txt-generator"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <FileText size={16} className="text-primary" />
            XML Sitemap URL
          </label>
          <input
            type="text"
            value={sitemapUrl}
            onChange={e => setSitemapUrl(e.target.value)}
            className="w-full text-xs p-3.5 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div className="p-4 rounded-xl border border-border bg-card space-y-3">
          <label className="text-xs font-semibold text-foreground flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={disallowAdmin}
              onChange={e => setDisallowAdmin(e.target.checked)}
              className="rounded accent-primary"
            />
            Disallow /admin/ and /api/ directories
          </label>
          <label className="text-xs font-semibold text-foreground flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={blockAiScrapers}
              onChange={e => setBlockAiScrapers(e.target.checked)}
              className="rounded accent-primary"
            />
            Block AI Scrapers (GPTBot, ClaudeBot, PerplexityBot)
          </label>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated robots.txt File</span>
            <button
              onClick={copyRobots}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied File!' : 'Copy robots.txt'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
            {robotsOutput}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
