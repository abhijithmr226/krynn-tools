import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Code, Copy, Check } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'schema-generator' && t.categorySlug === 'seo')!;

export default function SchemaGeneratorPage() {
  const [appName, setAppName] = useState('Krynn Tools');
  const [appCategory, setAppCategory] = useState('UtilitiesApplication');
  const [rating, setRating] = useState('4.9');
  const [ratingCount, setRatingCount] = useState('1280');
  const [copied, setCopied] = useState(false);

  const schemaJson = useMemo(() => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": appName,
      "applicationCategory": appCategory,
      "operatingSystem": "Any (Web Browser)",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": rating,
        "ratingCount": ratingCount,
        "bestRating": "5",
        "worstRating": "1"
      }
    };
    return `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
  }, [appName, appCategory, rating, ratingCount]);

  const copySchema = () => {
    navigator.clipboard.writeText(schemaJson);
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
        { name: 'Robots.txt Generator', slug: 'robots-txt-generator', categorySlug: 'seo' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="seo"
      toolSlug="schema-generator"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Code size={16} className="text-primary" />
            Application Name
          </label>
          <input
            type="text"
            value={appName}
            onChange={e => setAppName(e.target.value)}
            className="w-full text-xs p-3.5 rounded-xl border border-border bg-card text-foreground"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Category</label>
            <select
              value={appCategory}
              onChange={e => setAppCategory(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-muted/50 text-foreground"
            >
              <option value="UtilitiesApplication">Utilities Application</option>
              <option value="DeveloperApplication">Developer Application</option>
              <option value="MultimediaApplication">Multimedia Application</option>
              <option value="DesignApplication">Design Application</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Rating (1-5)</label>
            <input
              type="text"
              value={rating}
              onChange={e => setRating(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Rating Count</label>
            <input
              type="text"
              value={ratingCount}
              onChange={e => setRatingCount(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-border bg-card text-foreground"
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">Generated JSON-LD Schema</span>
            <button
              onClick={copySchema}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Schema!' : 'Copy JSON-LD Schema'}
            </button>
          </div>
          <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
            {schemaJson}
          </pre>
        </div>
      </div>
    </ToolLayout>
  );
}
