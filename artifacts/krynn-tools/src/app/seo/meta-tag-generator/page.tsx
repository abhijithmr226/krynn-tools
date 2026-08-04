import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Globe, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'meta-tag-generator' && t.categorySlug === 'seo')!;

export default function MetaTagGeneratorPage() {
  const [title, setTitle] = useState('Free Online Tools — Krynn Tools');
  const [description, setDescription] = useState('140+ free browser-based online tools for PDF, images, developer utilities, and AI prompts. 100% private with no file upload.');
  const [url, setUrl] = useState('https://www.krynntools.online');
  const [imageUrl, setImageUrl] = useState('https://www.krynntools.online/apple-touch-icon.png');
  const [copied, setCopied] = useState(false);

  const generatedTags = useMemo(() => {
    return `<!-- Primary Meta Tags -->
<title>${title}</title>
<meta name="title" content="${title}">
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${imageUrl}">

<!-- Twitter -->
<meta property="twitter:card" content="summary_large_image">
<meta property="twitter:url" content="${url}">
<meta property="twitter:title" content="${title}">
<meta property="twitter:description" content="${description}">
<meta property="twitter:image" content="${imageUrl}">`;
  }, [title, description, url, imageUrl]);

  const copyTags = () => {
    navigator.clipboard.writeText(generatedTags);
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
        { name: 'JSON-LD Schema Generator', slug: 'schema-generator', categorySlug: 'seo' },
        { name: 'Robots.txt Generator', slug: 'robots-txt-generator', categorySlug: 'seo' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="seo"
      toolSlug="meta-tag-generator"
    >
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-1 text-xs">
            <label className="font-semibold text-foreground flex items-center gap-2">
              <Globe size={16} className="text-primary" />
              Page Title
            </label>
            <span className={title.length > 60 ? "text-amber-500 font-bold" : "text-muted-foreground"}>{title.length}/60 chars</span>
          </div>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1 text-xs">
            <label className="font-semibold text-foreground">Meta Description</label>
            <span className={description.length > 160 ? "text-amber-500 font-bold" : "text-muted-foreground"}>{description.length}/160 chars</span>
          </div>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="w-full font-mono text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Canonical URL</label>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Open Graph Image URL</label>
            <input
              type="text"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
            />
          </div>
        </div>

        {/* Live Snippet Preview */}
        <div className="p-4 rounded-xl border border-border bg-card space-y-2">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Google Search Snippet Preview</div>
          <div className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer truncate">{title}</div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 truncate">{url}</div>
          <div className="text-xs text-muted-foreground line-clamp-2">{description}</div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated Meta Tags</span>
            <button
              onClick={copyTags}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Meta Tags!' : 'Copy HTML Meta Tags'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
            {generatedTags}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
