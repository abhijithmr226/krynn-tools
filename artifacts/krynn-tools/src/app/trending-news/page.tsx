import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "@phosphor-icons/react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateCollectionPageSchema } from "@/lib/seo";

interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  category: string;
  readTime: number;
}

export default function TrendingNewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/trending-news/data.json")
      .then((res) => res.json())
      .then((data: { articles?: NewsArticle[] }) => {
        setArticles(Array.isArray(data.articles) ? data.articles : []);
      })
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-app py-12 sm:py-16 space-y-10">
      {articles.length > 0 && (
        <JsonLd
          id="trending-news-index"
          data={generateCollectionPageSchema(
            "Trending Tech, AI & Security News",
            "Curated engineering, security, and software stories from across the web.",
            `${SITE_URL}/trending-news`,
            articles.map((a) => ({
              name: a.title,
              url: `/trending-news/${a.slug}`,
              description: a.summary,
            }))
          )}
        />
      )}

      <div className="max-w-2xl space-y-2 border-b border-[var(--color-border)] pb-8">
        <Breadcrumbs items={[{ label: "Trending News" }]} />
        <p className="krynn-kicker tabular-nums">
          Technology · AI · Cybersecurity · Open Source
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          Trending News
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)]">
          Curated engineering, security, and software stories from across the web.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="spinner" />
        </div>
      ) : articles.length === 0 ? (
        <p className="text-sm text-[var(--color-muted-foreground)] py-12 text-center">
          No articles available right now.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/trending-news/${article.slug}`}
              className="group tool-card justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
                  <span>{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.source}</span>
                </div>
                <h2 className="font-semibold text-[15px] leading-snug text-[var(--color-foreground)]">
                  {article.title}
                </h2>
                <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-3 leading-relaxed">
                  {article.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs font-medium text-[var(--color-foreground)]">
                <span>Read summary</span>
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
