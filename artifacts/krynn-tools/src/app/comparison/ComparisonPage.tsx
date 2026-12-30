import { useMemo } from "react";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Check, X } from "@phosphor-icons/react";
import { tools } from "@/lib/tools";
import KrynnIcon from "@/components/common/KrynnIcon";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateItemListSchema } from "@/lib/seo";

interface ComparisonData {
  slug: string;
  competitor: string;
  title: string;
  description: string;
  badge: string;
  limitsCompetitor: string;
  krynnAdvantage: string;
  recommendedToolSlugs: string[];
}

const comparisons: Record<string, ComparisonData> = {
  "ilovepdf-alternative": {
    slug: "ilovepdf-alternative",
    competitor: "iLovePDF",
    title: "Free iLovePDF Alternative — Private & In-Browser",
    description: "Process PDFs locally in your browser with zero file uploads, no task quotas, and no account required.",
    badge: "PDF Utility Suite",
    limitsCompetitor: "Uploads documents to remote servers with file size and daily limits.",
    krynnAdvantage: "100% client-side processing with zero uploads or task caps.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf", "unlock-pdf", "organize-pdf-pages"],
  },
  "smallpdf-alternative": {
    slug: "smallpdf-alternative",
    competitor: "Smallpdf",
    title: "Free Smallpdf Alternative — Unlimited Tasks",
    description: "Skip daily task limits with free browser-based PDF tools and zero login requirements.",
    badge: "Unlimited PDF Tools",
    limitsCompetitor: "Strict daily limits for free accounts.",
    krynnAdvantage: "Unlimited daily use with zero registration.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf", "pdf-to-jpg"],
  },
  "pdf24-alternative": {
    slug: "pdf24-alternative",
    competitor: "PDF24",
    title: "Free PDF24 Alternative — No Desktop Install",
    description: "Run PDF utilities directly in any modern browser on macOS, Windows, iOS, and Android.",
    badge: "Cross-Platform PDF",
    limitsCompetitor: "Requires desktop install for local execution.",
    krynnAdvantage: "Instant browser execution on any device.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf"],
  },
  "tinypng-alternative": {
    slug: "tinypng-alternative",
    competitor: "TinyPNG",
    title: "Free TinyPNG Alternative — Unlimited Image Compression",
    description: "Compress PNG, WebP, and JPG files locally without strict file size or batch caps.",
    badge: "Image Compression",
    limitsCompetitor: "5MB cap and 20-image batch limit for free users.",
    krynnAdvantage: "Local browser compression with zero server uploads.",
    recommendedToolSlugs: ["compress-image", "image-resizer", "crop-image", "convert-image"],
  },
  "removebg-alternative": {
    slug: "removebg-alternative",
    competitor: "Remove.bg",
    title: "Free Remove.bg Alternative — No Watermarks",
    description: "Remove backgrounds locally without credit walls or low-resolution previews.",
    badge: "Background Removal",
    limitsCompetitor: "Limits free exports to low-resolution previews.",
    krynnAdvantage: "Free high-resolution exports with no watermarks.",
    recommendedToolSlugs: ["remove-background", "compress-image", "image-resizer", "crop-image"],
  },
  "heic-converter-alternative": {
    slug: "heic-converter-alternative",
    competitor: "Cloud HEIC Converters",
    title: "Free HEIC Converter Alternative — Local Photo Conversion",
    description: "Convert iPhone HEIC photos to JPG or PNG privately inside your browser.",
    badge: "HEIC Conversion",
    limitsCompetitor: "Uploads personal photos to third-party servers.",
    krynnAdvantage: "Local conversion with instant downloads.",
    recommendedToolSlugs: ["heic-to-jpg", "convert-image", "compress-image"],
  },
  "grammarly-alternative": {
    slug: "grammarly-alternative",
    competitor: "Grammarly",
    title: "Free Grammarly Alternative — No Signup Writing Tools",
    description: "Fix grammar, rewrite sentences, and count words without creating an account.",
    badge: "Writing Utilities",
    limitsCompetitor: "Requires account registration and continuous cloud sync.",
    krynnAdvantage: "Instant writing utilities with zero login required.",
    recommendedToolSlugs: ["grammar-fixer", "word-counter"],
  },
  "iloveimg-alternative": {
    slug: "iloveimg-alternative",
    competitor: "iLoveIMG",
    title: "Free iLoveIMG Alternative — Clean Image Workspace",
    description: "Resize, crop, convert, and compress images locally with a clean interface.",
    badge: "Image Suite",
    limitsCompetitor: "Batch caps and server upload requirements.",
    krynnAdvantage: "Fast browser-based image processing.",
    recommendedToolSlugs: ["compress-image", "image-resizer", "crop-image", "svg-optimizer"],
  },
  "ezgif-alternative": {
    slug: "ezgif-alternative",
    competitor: "Ezgif",
    title: "Free Ezgif Alternative — Modern Graphics Tools",
    description: "Crop, resize, and optimize graphics with live previews in a responsive layout.",
    badge: "Graphics Utilities",
    limitsCompetitor: "Dated interface and server-side processing queues.",
    krynnAdvantage: "Modern responsive canvas tools.",
    recommendedToolSlugs: ["crop-image", "image-resizer", "svg-optimizer"],
  },
  "pdf-candy-alternative": {
    slug: "pdf-candy-alternative",
    competitor: "PDF Candy",
    title: "Free PDF Candy Alternative — No Cooldown Timers",
    description: "Convert and edit PDF files without hourly task wait periods.",
    badge: "Unlimited PDF Tools",
    limitsCompetitor: "Enforces hourly wait periods between free tasks.",
    krynnAdvantage: "Zero waiting periods or cooldown timers.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf"],
  },
};

export default function ComparisonPage() {
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;

  const data = useMemo(() => {
    const key = slug || "ilovepdf-alternative";
    return comparisons[key] || comparisons["ilovepdf-alternative"];
  }, [slug]);

  const recommendedTools = useMemo(() => {
    return data.recommendedToolSlugs
      .map((s) => tools.find((t) => t.slug === s))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [data]);

  return (
    <div className="container-app max-w-4xl py-12 sm:py-16 space-y-12">
      <JsonLd
        id={`comparison-${data.slug}`}
        data={generateItemListSchema(
          data.title,
          `${SITE_URL}/${data.slug}`,
          recommendedTools.map((t) => ({
            name: t.name,
            url: `/${t.categorySlug}/${t.slug}`,
            description: t.description,
          }))
        )}
      />

      <Breadcrumbs items={[{ label: `${data.competitor} Alternative` }]} />

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
      >
        <ArrowLeft size={14} /> Back to home
      </Link>

      <header className="space-y-3 border-b border-[var(--color-border)] pb-8">
        <p className="krynn-kicker">
          Comparison · {data.badge}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          {data.title}
        </h1>
        <p className="text-base text-[var(--color-muted-foreground)] leading-relaxed max-w-2xl">
          {data.description}
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-xs text-[var(--color-muted-foreground)]">
              <th className="p-4 font-semibold">Feature</th>
              <th className="p-4 font-semibold">{data.competitor}</th>
              <th className="p-4 font-semibold text-[var(--color-foreground)]">Krynn Tools</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            <tr>
              <td className="p-4 font-medium text-[var(--color-foreground)]">File privacy</td>
              <td className="p-4 text-[var(--color-muted-foreground)]">
                <span className="inline-flex items-center gap-1.5">
                  <X size={14} className="shrink-0" /> Uploads to remote servers
                </span>
              </td>
              <td className="p-4 text-[var(--color-foreground)]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check size={14} className="text-[var(--color-success)] shrink-0" /> Local browser processing
                </span>
              </td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-[var(--color-foreground)]">Limits</td>
              <td className="p-4 text-[var(--color-muted-foreground)]">{data.limitsCompetitor}</td>
              <td className="p-4 font-medium text-[var(--color-foreground)]">{data.krynnAdvantage}</td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-[var(--color-foreground)]">Account</td>
              <td className="p-4 text-[var(--color-muted-foreground)]">Sign-up or upgrade prompt</td>
              <td className="p-4 font-medium text-[var(--color-foreground)]">No account required</td>
            </tr>
          </tbody>
        </table>
      </div>

      {recommendedTools.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
            Recommended alternatives
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedTools.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.categorySlug}/${t.slug}`}
                className="group tool-card justify-between"
              >
                <div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] mb-3">
                    <KrynnIcon name={t.icon} size={18} weight="regular" />
                  </span>
                  <h3 className="font-semibold text-sm text-[var(--color-foreground)] mb-1">
                    {t.name}
                  </h3>
                  <p className="text-xs text-[var(--color-muted-foreground)] line-clamp-2">
                    {t.description}
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex items-center justify-between text-xs font-medium text-[var(--color-foreground)]">
                  <span>Open tool</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
