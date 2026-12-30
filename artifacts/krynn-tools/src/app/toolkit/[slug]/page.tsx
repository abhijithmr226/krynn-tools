import { Link, useParams } from "wouter";
import { tools } from "@/lib/tools";
import KrynnIcon from "@/components/common/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateCollectionPageSchema } from "@/lib/seo";
import { ArrowRight } from "@phosphor-icons/react";

const TOOLKIT_CONFIG: Record<string, { title: string; description: string; categories: string[] }> = {
  "best-ai-tools": {
    title: "Best Free AI Writing Tools",
    description: "Curated writing, rewriting, grammar checking, and prompt engineering utilities that run fast with no signup.",
    categories: ["ai-writing", "text"],
  },
  "developer-toolkit": {
    title: "Developer Toolkit",
    description: "Essential browser-based utilities for formatting JSON, decoding JWTs, testing regex, and encoding data privately.",
    categories: ["dev", "security"],
  },
  "best-pdf-tools": {
    title: "Best Free PDF Tools",
    description: "Compress, merge, split, convert, and organize PDF documents directly in your browser with zero file uploads.",
    categories: ["pdf"],
  },
  "best-seo-tools": {
    title: "Best Free SEO & Content Tools",
    description: "Word counters, meta length checkers, image compressors, and writing utilities built for publishing clean web pages.",
    categories: ["text", "image", "ai-writing"],
  },
  "designer-toolkit": {
    title: "Designer Toolkit",
    description: "Interactive CSS generators, color palettes, image resizers, and compressors crafted for web designers.",
    categories: ["design", "image"],
  },
  "content-creator-toolkit": {
    title: "Content Creator Toolkit",
    description: "Social media counters, image resizers, caption helpers, and quick media optimizers for every major platform.",
    categories: ["social-media", "image", "text"],
  },
};

export default function ToolkitPage() {
  const { slug } = useParams<{ slug: string }>();
  const key = slug || "toolkit";
  const config = TOOLKIT_CONFIG[key];
  const title = config?.title || key.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  const description =
    config?.description || "Free browser-based utilities with private local processing and no signup required.";
  const matched = config
    ? tools.filter((t) => config.categories.includes(t.categorySlug))
    : tools.slice(0, 12);
  const featured = matched.slice(0, 18);

  return (
    <div className="container-app py-12 sm:py-16 space-y-10">
      <JsonLd
        id={`toolkit-${key}`}
        data={generateCollectionPageSchema(
          title,
          description,
          `${SITE_URL}/toolkit/${key}`,
          featured.map((t) => ({ name: t.name, url: `/${t.categorySlug}/${t.slug}`, description: t.description }))
        )}
      />

      <div className="max-w-2xl space-y-2 border-b border-[var(--color-border)] pb-8">
        <Breadcrumbs items={[{ label: title }]} />
        <p className="krynn-kicker">Curated Toolkit · {featured.length} tools</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          {title}
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)] leading-relaxed">
          {description}
        </p>
      </div>
      <div className="grid-3">
        {featured.map((tool) => (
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
                <ArrowRight size={15} className="text-[var(--color-muted-foreground)] group-hover:translate-x-0.5 transition-transform" />
              </div>
              <h2 className="text-[15px] font-semibold text-[var(--color-foreground)] mb-1.5">
                {tool.name}
              </h2>
              <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2">
                {tool.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
