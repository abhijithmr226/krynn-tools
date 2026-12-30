import { Link, useParams } from "wouter";
import { searchTools, tools } from "@/lib/tools";
import KrynnIcon from "@/components/common/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateCollectionPageSchema } from "@/lib/seo";
import { ArrowRight } from "@phosphor-icons/react";

export default function ProgrammaticHubPage() {
  const { slug } = useParams<{ slug: string }>();
  const query = (slug || "").replace(/-/g, " ").trim();
  const title = query
    ? query.replace(/\b\w/g, (l) => l.toUpperCase())
    : "Online Tools";
  const matched = query ? searchTools(query).slice(0, 12) : [];
  const items = matched.length > 0 ? matched : tools.slice(0, 12);
  const description = `Browse free browser-based ${title.toLowerCase()} utilities. Private local processing with no signup or watermarks.`;
  const pageUrl = `${SITE_URL}${typeof window !== "undefined" ? window.location.pathname : ""}`;

  return (
    <div className="container-app py-12 sm:py-16 space-y-10">
      <JsonLd
        id={`hub-${slug || "tools"}`}
        data={generateCollectionPageSchema(
          title,
          description,
          pageUrl,
          items.map((t) => ({
            name: t.name,
            url: `/${t.categorySlug}/${t.slug}`,
            description: t.description,
          }))
        )}
      />

      <div className="max-w-2xl space-y-2 border-b border-[var(--color-border)] pb-8">
        <Breadcrumbs items={[{ label: title }]} />
        <p className="krynn-kicker">Collection · {items.length} tools</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          {title}
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)]">
          {description}
        </p>
      </div>
      <div className="grid-3">
        {items.map((tool) => (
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
