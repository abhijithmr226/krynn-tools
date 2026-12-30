import { Tool } from "./tools";

export const SITE_URL = "https://www.krynntools.online";
export const SITE_NAME = "Krynn Tools";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.png`;

export function toIsoDate(dateStr?: string): string {
  if (!dateStr) return "2026-12-29";
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }
  return "2026-12-29";
}

export function generateToolSchema(tool: Tool): object {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: `${SITE_URL}/${tool.categorySlug}/${tool.slug}`,
    description: tool.seoDescription || tool.description,
    applicationCategory: getCategoryApplicationType(tool.categorySlug),
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript and a modern web browser",
    image: DEFAULT_OG_IMAGE,
    inLanguage: "en-US",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/OnlineOnly",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export interface BreadcrumbSchemaItem {
  label: string;
  href?: string;
}

export function generateBreadcrumbSchema(
  items: BreadcrumbSchemaItem[],
  currentUrl?: string
): object {
  const fullItems = [{ label: "Home", href: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: fullItems.map((item, idx) => {
      const url = item.href
        ? `${SITE_URL}${item.href === "/" ? "" : item.href}`
        : currentUrl || (typeof window !== "undefined" ? `${SITE_URL}${window.location.pathname}` : SITE_URL);
      return {
        "@type": "ListItem",
        position: idx + 1,
        name: item.label,
        item: url,
      };
    }),
  };
}

export function generateFaqSchema(
  faqs: Array<{ question: string; answer: string }>
): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function generateItemListSchema(
  name: string,
  url: string,
  items: Array<{ name: string; url: string; description?: string }>
): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function generateCollectionPageSchema(
  name: string,
  description: string,
  url: string,
  items: Array<{ name: string; url: string; description?: string }>
): object {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: "en-US",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.slice(0, 30).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        url: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
      })),
    },
  };
}

export function generateArticleSchema(post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  image?: string;
}): object {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const imageUrl = post.image
    ? post.image.startsWith("http")
      ? post.image
      : `${SITE_URL}${post.image}`
    : DEFAULT_OG_IMAGE;
  const iso = toIsoDate(post.date);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: [imageUrl],
    datePublished: iso,
    dateModified: iso,
    articleSection: post.category,
    inLanguage: "en-US",
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/web-app-manifest-512x512.png`,
        width: 512,
        height: 512,
      },
    },
  };
}

function getCategoryApplicationType(categorySlug: string): string {
  const mapping: Record<string, string> = {
    pdf: "MultimediaApplication",
    image: "MultimediaApplication",
    text: "UtilitiesApplication",
    dev: "DeveloperApplication",
    design: "DesignApplication",
    calculators: "UtilitiesApplication",
    security: "SecurityApplication",
    misc: "UtilitiesApplication",
    "social-media": "UtilitiesApplication",
    "ai-writing": "UtilitiesApplication",
  };
  return mapping[categorySlug] || "UtilitiesApplication";
}
