import { useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { blogPosts } from '@/lib/blog-data';
import { tools } from '@/lib/tools';
import KrynnIcon from '@/components/common/KrynnIcon';
import { ArrowLeft, Clock, Calendar, Sparkle, CaretRight } from '@phosphor-icons/react';

export default function BlogPostTemplate() {
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;

  const post = useMemo(() => {
    return blogPosts.find((p) => p.slug === slug) || blogPosts[0];
  }, [slug]);

  const recommendedTools = useMemo(() => {
    return tools.filter((t) => t.popular).slice(0, 6);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground py-10">
      <div className="container-app max-w-4xl space-y-8">
        <Link href="/blog" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft size={14} /> Back to Blog
        </Link>

        {/* Header Banner */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="px-2.5 py-1 rounded-full font-semibold bg-primary/10 text-primary border border-primary/20">
              {post.category}
            </span>
            <span className="flex items-center gap-1"><Calendar size={14} /> {post.date}</span>
            <span className="flex items-center gap-1"><Clock size={14} /> {post.readingTime} read</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-foreground">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed border-l-4 border-primary pl-4 py-1 italic">
            {post.description}
          </p>
        </div>

        {/* Article Body */}
        <article className="prose dark:prose-invert max-w-none space-y-6 text-foreground leading-relaxed text-sm sm:text-base">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-3">
            <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
              <Sparkle size={20} className="text-primary" /> Key Takeaways & Overview
            </h2>
            <p className="text-muted-foreground leading-relaxed text-sm">
              In 2026, web productivity tools have evolved from slow server-side cloud utilities to 100% private, instant client-side WebAssembly apps. Krynn Tools provides 140+ browser utilities processing data entirely inside your local device memory.
            </p>
          </div>

          <h2 className="text-2xl font-bold text-foreground">Why Browser-Based Privacy Matters in 2026</h2>
          <p>
            When processing sensitive PDF invoices, financial spreadsheets, developer JWT tokens, or proprietary client images, uploading files to remote servers introduces security risks, network latency, and strict file size caps.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 my-6">
            <div className="p-5 rounded-2xl bg-card border border-border space-y-2">
              <h3 className="font-bold text-base text-foreground">🔒 100% Private Processing</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                All algorithms run locally in WebAssembly and browser JS engine. Zero bytes leave your browser.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-card border border-border space-y-2">
              <h3 className="font-bold text-base text-foreground">⚡ Zero Queue Waiting</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Instant execution without server queue delays, file limits, or mandatory email registration.
              </p>
            </div>
          </div>
        </article>

        {/* Recommended Free Tools Section */}
        <div className="space-y-4 pt-8 border-t border-border">
          <h2 className="text-xl font-bold text-foreground">Try These Related Free Web Tools</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedTools.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.categorySlug}/${t.slug}`}
                className="group flex flex-col justify-between p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all"
              >
                <div className="space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                    <KrynnIcon name={t.icon} size={18} weight="duotone" color="var(--color-primary)" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                      {t.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {t.description}
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-xs font-semibold text-primary">
                  <span>Use Tool</span>
                  <CaretRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
