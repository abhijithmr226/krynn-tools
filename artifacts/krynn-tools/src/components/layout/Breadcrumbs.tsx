import { Link } from "wouter";
import JsonLd from "@/components/common/JsonLd";
import { generateBreadcrumbSchema } from "@/lib/seo";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <JsonLd id="breadcrumbs" data={generateBreadcrumbSchema(items)} />
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-muted-foreground)]">
        <li>
          <Link href="/" className="hover:text-[var(--color-foreground)] transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            {item.href ? (
              <Link href={item.href} className="hover:text-[var(--color-foreground)] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--color-foreground)] font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
