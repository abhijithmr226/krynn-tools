import { useMemo } from "react";
import { Link, useParams } from "wouter";
import { blogPosts } from "@/lib/blog-data";
import { tools } from "@/lib/tools";
import KrynnIcon from "@/components/common/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { generateArticleSchema, toIsoDate } from "@/lib/seo";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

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
    <div className="container-app max-w-3xl py-12 sm:py-16 space-y-10">
      <JsonLd id={`article-${post.slug}`} data={generateArticleSchema(post)} />

      <Breadcrumbs
        items={[
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
      >
        <ArrowLeft size={14} /> Back to Blog
      </Link>

      <header className="space-y-4 border-b border-[var(--color-border)] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
          <span className="krynn-kicker">{post.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={toIsoDate(post.date)}>{post.date}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime} read</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight text-[var(--color-foreground)]">
          {post.title}
        </h1>

        <p className="text-base text-[var(--color-muted-foreground)] leading-relaxed">
          {post.description}
        </p>
      </header>

      <article className="space-y-6 text-[15px] text-[var(--color-foreground)] leading-relaxed">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          Why browser-based processing matters
        </h2>
        <p className="text-[var(--color-muted-foreground)]">
          When working with sensitive PDF documents, spreadsheets, developer tokens, or private images, uploading files to remote cloud servers adds unnecessary risk, waiting time, and file size caps. Krynn Tools executes directly in your browser memory so your files never leave your device.
        </p>

        <div className="grid gap-6 sm:grid-cols-2 py-6 border-t border-b border-[var(--color-border)]">
          <div>
            <h3 className="font-semibold text-sm text-[var(--color-foreground)] mb-1">
              01. Local privacy
            </h3>
            <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
              Processing runs inside your device browser with zero server uploads or stored copies.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-[var(--color-foreground)] mb-1">
              02. Instant turnaround
            </h3>
            <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
              No upload queues, registration walls, or hourly task caps blocking your workflow.
            </p>
          </div>
        </div>
      </article>

      <section className="space-y-5 pt-4">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
          Related free tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {recommendedTools.map((t) => (
            <Link
              key={t.slug}
              href={`/${t.categorySlug}/${t.slug}`}
              className="group krynn-glass-card flex items-center gap-3 p-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] group-hover:border-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors">
                <KrynnIcon name={t.icon} size={18} weight="regular" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm text-[var(--color-foreground)] truncate">
                  {t.name}
                </div>
                <div className="text-xs text-[var(--color-muted-foreground)] truncate">
                  {t.category}
                </div>
              </div>
              <ArrowRight
                size={14}
                className="text-[var(--color-muted-foreground)] group-hover:translate-x-0.5 transition-transform shrink-0"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
