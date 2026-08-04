import { useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { toolkits } from '@/lib/toolkits';
import { tools, categories } from '@/lib/tools';
import KrynnIcon from '@/components/common/KrynnIcon';
import { CaretRight, Sparkle, ArrowLeft } from '@phosphor-icons/react';

export function generateStaticParams() {
  return toolkits.map((t) => ({ slug: t.slug }));
}

export default function ToolkitPage() {
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;

  const toolkit = useMemo(() => {
    return toolkits.find((t) => t.slug === slug) || toolkits[0];
  }, [slug]);

  const toolkitTools = useMemo(() => {
    return toolkit.toolSlugs
      .map((s) => tools.find((t) => t.slug === s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [toolkit]);

  return (
    <div className="min-h-screen bg-background text-foreground py-10">
      <div className="container-app space-y-8">
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft size={14} /> Back to All Tools
        </Link>

        {/* Hero Section */}
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 relative overflow-hidden shadow-sm">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <Sparkle size={14} />
              {toolkit.badge}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
              {toolkit.name}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {toolkit.description}
            </p>
          </div>
        </div>

        {/* Tool Cards Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            Included Utilities ({toolkitTools.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {toolkitTools.map((t) => {
              const cat = categories.find((c) => c.slug === t.categorySlug);
              const color = cat?.color ?? "var(--color-primary)";

              return (
                <Link
                  key={t.slug}
                  href={`/${t.categorySlug}/${t.slug}`}
                  className="group flex flex-col justify-between p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform" style={{ background: `${color}18` }}>
                        <KrynnIcon name={t.icon} size={20} weight="duotone" color={color} />
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded bg-muted">
                        100% Free
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                        {t.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                        {t.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-primary">
                    <span>Use Utility</span>
                    <CaretRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
