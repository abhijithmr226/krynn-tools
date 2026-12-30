import { Link, useParams } from "wouter";
import { categories, getToolsByCategory } from "@/lib/tools";
import CategoryClient from "@/app/[slug]/CategoryClient";

export default function CategoryPage({ slug: propSlug }: { slug?: string }) {
  const params = useParams<{ slug?: string }>();
  const slug = propSlug ?? params?.slug ?? "";
  const cat = categories.find((c) => c.slug === slug);
  const catTools = getToolsByCategory(slug);

  if (!cat) {
    return (
      <div className="container-app py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-[var(--color-foreground)]">Category not found</h1>
        <Link href="/" className="btn-secondary inline-flex">
          Back to home
        </Link>
      </div>
    );
  }

  return <CategoryClient cat={cat} catTools={catTools} currentSlug={slug} />;
}
