import { useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { Sparkle, ArrowLeft, CaretRight, Shield, Lightning } from '@phosphor-icons/react';
import { tools } from '@/lib/tools';
import KrynnIcon from '@/components/common/KrynnIcon';

interface HubData {
  type: string;
  slug: string;
  title: string;
  description: string;
  badge: string;
  targetCategorySlug: string;
}

export default function ProgrammaticHubPage() {
  const params = useParams<{ type?: string; slug?: string }>();
  const type = params?.type || "generators";
  const slug = params?.slug || "uuid";

  const hubTitle = useMemo(() => {
    const cleanSlug = slug.replace(/-/g, ' ').toUpperCase();
    return `${cleanSlug} ${type.toUpperCase()} Hub — Free Online Tools`;
  }, [type, slug]);

  const categoryTools = useMemo(() => {
    const term = slug.toLowerCase();
    const matched = tools.filter((t) => {
      const matchSlug = t.slug.includes(term) || t.keywords.some((k) => k.includes(term));
      return matchSlug;
    });
    return matched.length > 0 ? matched.slice(0, 12) : tools.filter(t => t.popular).slice(0, 6);
  }, [slug]);

  return (
    <div className="min-h-screen bg-background text-foreground py-10">
      <div className="container-app space-y-10">
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft size={14} /> Back to All Tools
        </Link>

        {/* Hero Banner */}
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 relative overflow-hidden shadow-sm">
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <Sparkle size={14} />
              Programmatic SEO Hub
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
              {hubTitle}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Explore 100% free online {slug.replace(/-/g, ' ')} {type} tools with zero sign-up, zero file uploads, and complete in-browser WebAssembly privacy.
            </p>
          </div>
        </div>

        {/* Tool Cards */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            Available Free Utilities ({categoryTools.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryTools.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.categorySlug}/${t.slug}`}
                className="group flex flex-col justify-between p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <KrynnIcon name={t.icon} size={20} weight="duotone" color="var(--color-primary)" />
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
                  <span>Open Free Utility</span>
                  <CaretRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
