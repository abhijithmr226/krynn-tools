import { useState, useMemo } from "react";
import { Link } from "wouter";
import { blogPosts } from "@/lib/blog-data";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateCollectionPageSchema } from "@/lib/seo";
import { ArrowRight } from "@phosphor-icons/react";

export { blogPosts } from "@/lib/blog-data";

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const postCategories = useMemo(() => {
    const set = new Set(blogPosts.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    return selectedCategory === "All"
      ? blogPosts
      : blogPosts.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="container-app py-12 sm:py-16 space-y-10">
      <JsonLd
        id="blog-index"
        data={generateCollectionPageSchema(
          "Krynn Tools Blog & Guides",
          "Practical walkthroughs on PDF workflows, image optimization, developer utilities, and browser-first privacy.",
          `${SITE_URL}/blog`,
          blogPosts.map((p) => ({
            name: p.title,
            url: `/blog/${p.slug}`,
            description: p.description,
          }))
        )}
      />

      <div className="max-w-2xl space-y-2 border-b border-[var(--color-border)] pb-8">
        <Breadcrumbs items={[{ label: "Blog" }]} />
        <p className="krynn-kicker tabular-nums">
          Guides &amp; tutorials · {blogPosts.length} articles
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          Blog &amp; Guides
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)] leading-relaxed">
          Practical walkthroughs on PDF workflows, image optimization, developer utilities, and browser-first privacy.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[var(--color-border)] custom-scrollbar">
        {postCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? "bg-[var(--color-primary)] text-white shadow-[0_0_16px_rgba(244,31,35,0.35)]"
                : "border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:border-[var(--color-primary)]/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden hover:border-[var(--color-foreground)] transition-colors"
          >
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-muted)]">
              <img
                src={post.image}
                alt={post.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col p-5 gap-3">
              <div className="flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime} read</span>
              </div>

              <h2 className="text-[15px] font-semibold leading-snug text-[var(--color-foreground)]">
                {post.title}
              </h2>

              <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2 flex-1 leading-relaxed">
                {post.description}
              </p>

              <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
                <span>{post.date}</span>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--color-foreground)]">
                  Read
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
