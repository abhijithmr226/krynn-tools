import { useState, useMemo } from "react";
import { Link } from "wouter";
import KrynnIcon from "@/components/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { categories } from "@/lib/tools";
import { categorySeoData } from "@/lib/category-seo";
import {
  SITE_URL,
  generateCollectionPageSchema,
  generateFaqSchema,
} from "@/lib/seo";
import {
  ArrowRight,
  Plus,
  Minus,
  MagnifyingGlass,
  X,
  Star,
} from "@phosphor-icons/react";

const PAGE_SIZE = 12;

type SortMode = "default" | "az" | "za";

interface CategoryClientProps {
  cat: { slug: string; name: string; description: string; color: string; icon: string };
  catTools: Array<{
    slug: string;
    name: string;
    description: string;
    icon: string;
    categorySlug: string;
    keywords?: string[];
    popular?: boolean;
  }>;
  currentSlug: string;
}

export default function CategoryClient({ cat, catTools, currentSlug }: CategoryClientProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [query, setQuery] = useState("");
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("default");

  const popularCount = useMemo(
    () => catTools.filter((t) => t.popular).length,
    [catTools]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = catTools.filter((t) => {
      if (onlyPopular && !t.popular) return false;
      if (!q) return true;
      const inName = t.name.toLowerCase().includes(q);
      const inDesc = t.description.toLowerCase().includes(q);
      const inKeywords = (t.keywords ?? []).some((k) => k.toLowerCase().includes(q));
      return inName || inDesc || inKeywords;
    });

    if (sortMode === "az") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === "za") {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [catTools, query, onlyPopular, sortMode]);

  const visibleTools = filteredTools.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTools.length;
  const hasActiveFilter = query.trim() !== "" || onlyPopular || sortMode !== "default";
  const seoData = categorySeoData[currentSlug];

  const resetFilters = () => {
    setQuery("");
    setOnlyPopular(false);
    setSortMode("default");
    setVisibleCount(PAGE_SIZE);
  };

  const categoryUrl = `${SITE_URL}/${cat.slug}`;
  const collectionSchema = generateCollectionPageSchema(
    cat.name,
    cat.description,
    categoryUrl,
    catTools.map((t) => ({
      name: t.name,
      url: `/${t.categorySlug}/${t.slug}`,
      description: t.description,
    }))
  );

  return (
    <div className="container-app py-12 sm:py-16 space-y-16">
      <JsonLd id={`category-collection-${cat.slug}`} data={collectionSchema} />
      {seoData?.faqs?.length ? (
        <JsonLd id={`category-faq-${cat.slug}`} data={generateFaqSchema(seoData.faqs)} />
      ) : null}

      <div className="max-w-2xl space-y-3 border-b border-[var(--color-border)] pb-8">
        <Breadcrumbs items={[{ label: cat.name }]} />
        <p className="krynn-kicker tabular-nums">
          Category · {catTools.length} {catTools.length === 1 ? "tool" : "tools"}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          {cat.name}
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)] leading-relaxed">
          {cat.description}
        </p>
      </div>

      {/* Live Search, Filter & Sort Controls */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder={`Search ${cat.name.toLowerCase()}…`}
              aria-label={`Search ${cat.name}`}
              className="w-full h-11 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] pl-11 pr-10 text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:border-[var(--color-primary)] focus:outline-none transition-colors"
              style={{ borderRadius: "9999px", paddingLeft: "2.75rem", paddingRight: "2.5rem" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {popularCount > 0 && (
              <div className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setOnlyPopular(false);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    !onlyPopular
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  }`}
                >
                  All ({catTools.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOnlyPopular(true);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    onlyPopular
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                  }`}
                >
                  <Star size={12} weight={onlyPopular ? "fill" : "regular"} />
                  Popular ({popularCount})
                </button>
              </div>
            )}

            <select
              value={sortMode}
              onChange={(e) => {
                setSortMode(e.target.value as SortMode);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Sort tools"
              className="h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-foreground)] cursor-pointer"
              style={{ width: "auto", minHeight: "2.5rem", borderRadius: "9999px", paddingTop: "0.35rem", paddingBottom: "0.35rem" }}
            >
              <option value="default">Sort: Featured</option>
              <option value="az">Sort: A–Z</option>
              <option value="za">Sort: Z–A</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
          <span className="font-mono tabular-nums">
            Showing {visibleTools.length} of {filteredTools.length}{" "}
            {filteredTools.length === 1 ? "tool" : "tools"}
            {query.trim() ? ` for "${query.trim()}"` : ""}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {visibleTools.length > 0 ? (
          <div className="grid-3">
            {visibleTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${cat.slug}/${tool.slug}`}
                className="group tool-card justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] group-hover:border-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors">
                      <KrynnIcon name={tool.icon} size={18} weight="regular" />
                    </span>
                    <div className="flex items-center gap-2">
                      {tool.popular && (
                        <Star
                          size={14}
                          weight="fill"
                          className="text-[var(--color-primary)]"
                          aria-label="Popular tool"
                        />
                      )}
                      <ArrowRight
                        size={15}
                        className="text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)] group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                  </div>
                  <h2 className="text-[15px] font-semibold text-[var(--color-foreground)] mb-1.5">
                    {tool.name}
                  </h2>
                  <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed line-clamp-2">
                    {tool.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[var(--color-foreground)]">
              No matching tools found
            </p>
            <p className="text-sm text-[var(--color-muted-foreground)]">
              Try a different keyword or clear the active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary mt-2"
            >
              Reset filters
            </button>
          </div>
        )}

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="btn-secondary"
            >
              Show more ({filteredTools.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {seoData && (
        <div className="pt-12 border-t border-[var(--color-border)] grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <span className="krynn-kicker">Guide</span>
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--color-foreground)]">
              {seoData.guideTitle}
            </h2>
            <div className="space-y-6">
              {seoData.sections.map((section, idx) => (
                <div key={idx} className="space-y-2">
                  <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                    {section.heading}
                  </h3>
                  <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                    {section.content}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {seoData.faqs.length > 0 && (
            <div className="lg:col-span-5 space-y-4">
              <span className="krynn-kicker">FAQ</span>
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--color-foreground)]">
                Common questions
              </h2>
              <div className="space-y-3">
                {seoData.faqs.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div
                      key={item.question}
                      className={`rounded-xl border transition-colors ${
                        open
                          ? "border-[var(--color-primary)]/50 bg-[var(--color-surface)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        aria-expanded={open}
                        className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left cursor-pointer"
                      >
                        <span className="text-sm font-semibold text-[var(--color-foreground)]">
                          {item.question}
                        </span>
                        <span className="text-[var(--color-primary)] shrink-0">
                          {open ? <Minus size={15} weight="bold" /> : <Plus size={15} weight="bold" />}
                        </span>
                      </button>
                      {open && (
                        <div className="px-4 pb-4 text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="pt-12 border-t border-[var(--color-border)] space-y-6">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
          Other categories
        </h2>
        <div className="grid-4">
          {categories
            .filter((c) => c.slug !== currentSlug)
            .map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="group krynn-glass-card flex items-center gap-3 p-3.5"
              >
                <KrynnIcon
                  name={c.icon}
                  size={18}
                  weight="regular"
                  color="var(--color-muted-foreground)"
                />
                <span className="font-semibold text-sm text-[var(--color-foreground)] truncate">
                  {c.name}
                </span>
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
