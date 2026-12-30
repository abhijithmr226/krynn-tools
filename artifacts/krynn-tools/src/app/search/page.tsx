import { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import { categories, searchTools, tools } from "@/lib/tools";
import KrynnIcon from "@/components/common/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateCollectionPageSchema } from "@/lib/seo";
import { MagnifyingGlass, ArrowRight, X } from "@phosphor-icons/react";

export default function SearchPage() {
  const initialQuery = useMemo(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") || "";
  }, []);
  const [query, setQuery] = useState(initialQuery);
  const [activeCat, setActiveCat] = useState("all");

  const results = useMemo(() => {
    const base = query.trim() ? searchTools(query.trim()) : tools;
    return activeCat === "all"
      ? base
      : base.filter((t) => t.categorySlug === activeCat);
  }, [query, activeCat]);

  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) return;
    if (query.trim()) {
      robotsMeta.setAttribute("content", "noindex, follow");
    } else {
      robotsMeta.setAttribute(
        "content",
        "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
      );
    }
  }, [query]);

  return (
    <div className="container-app py-12 sm:py-16 space-y-8">
      <JsonLd
        id="tools-directory"
        data={generateCollectionPageSchema(
          "All Free Online Tools — Krynn Tools",
          `Browse and filter ${tools.length} free browser-based utilities across PDF, Image, Developer, Design, Text, Calculators, Security, and AI Writing.`,
          `${SITE_URL}/search`,
          tools.slice(0, 30).map((t) => ({
            name: t.name,
            url: `/${t.categorySlug}/${t.slug}`,
            description: t.description,
          }))
        )}
      />

      <div className="max-w-2xl space-y-4">
        <Breadcrumbs items={[{ label: "All Tools" }]} />
        <p className="krynn-kicker tabular-nums">
          All utilities · {tools.length} tools
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          Find a tool
        </h1>
        <div className="relative flex items-center">
          <MagnifyingGlass
            size={17}
            weight="bold"
            className="absolute left-4 text-[var(--color-muted-foreground)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search PDF, image, developer, calculator, or AI tools…"
            className="h-12 pl-11 pr-10 rounded-full"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3.5 p-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap border-b border-[var(--color-border)] pb-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeCat === "all"
                ? "bg-[var(--color-primary)] text-white shadow-[0_0_16px_rgba(244,31,35,0.38)]"
                : "border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:border-[var(--color-primary)]/50"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setActiveCat(c.slug)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeCat === c.slug
                  ? "bg-[var(--color-primary)] text-white shadow-[0_0_16px_rgba(244,31,35,0.38)]"
                  : "border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] hover:border-[var(--color-primary)]/50"
              }`}
            >
              {c.name.replace(/ Tools$/, "")}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[var(--color-muted-foreground)] tabular-nums">
          {results.length} {results.length === 1 ? "result" : "results"}
        </span>
      </div>

      {results.length > 0 ? (
        <div className="grid-3">
          {results.map((tool) => (
            <Link
              key={`${tool.categorySlug}-${tool.slug}`}
              href={`/${tool.categorySlug}/${tool.slug}`}
              className="group tool-card justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] group-hover:border-[var(--color-primary)] group-hover:text-[var(--color-primary)] transition-colors">
                    <KrynnIcon name={tool.icon} size={18} weight="regular" />
                  </span>
                  <ArrowRight
                    size={15}
                    className="text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)] group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <h2 className="text-[15px] font-semibold text-[var(--color-foreground)] mb-1.5">
                  {tool.name}
                </h2>
                <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--color-border)] text-xs text-[var(--color-muted-foreground)]">
                {tool.category}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3 border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)]">
          <p className="text-sm text-[var(--color-muted-foreground)]">
            No tools matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCat("all");
            }}
            className="btn-secondary"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
