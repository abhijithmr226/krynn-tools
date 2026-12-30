import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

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

export default function NewsArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/trending-news/data.json")
      .then((res) => res.json())
      .then((data: { articles?: NewsArticle[] }) => {
        const found = (data.articles ?? []).find((a) => a.slug === slug) ?? null;
        setArticle(found);
      })
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container-app max-w-3xl py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-[var(--color-foreground)]">Article not found</h1>
        <Link href="/trending-news" className="btn-secondary inline-flex">
          Back to trending news
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app max-w-3xl py-12 sm:py-16 space-y-8">
      <Link
        href="/trending-news"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
      >
        <ArrowLeft size={14} /> Back to trending news
      </Link>
      <header className="space-y-3 border-b border-[var(--color-border)] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
          <span>{article.category}</span>
          <span aria-hidden="true">·</span>
          <span>{article.source}</span>
          <span aria-hidden="true">·</span>
          <span>{article.publishedAt}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--color-foreground)]">
          {article.title}
        </h1>
      </header>
      <p className="text-base leading-relaxed text-[var(--color-muted-foreground)]">
        {article.summary}
      </p>
      {article.sourceUrl && (
        <a
          href={article.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Read original story
          <ArrowRight size={15} weight="bold" />
        </a>
      )}
    </div>
  );
}
