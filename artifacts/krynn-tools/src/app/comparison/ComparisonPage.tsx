import { useMemo } from 'react';
import { Link, useParams } from 'wouter';
import { Shield, Lightning, Lock, Check, X, ArrowLeft, CaretRight, Sparkle } from '@phosphor-icons/react';
import { tools } from '@/lib/tools';
import KrynnIcon from '@/components/common/KrynnIcon';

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
    title: "Best Free iLovePDF Alternative 2026 — 100% In-Browser & Private",
    description: "Looking for an iLovePDF alternative without file upload risks or premium paywalls? Krynn Tools processes all PDFs 100% locally in your browser with zero file uploads and no task limits.",
    badge: "PDF Utility Suite",
    limitsCompetitor: "Uploads private documents to remote cloud servers. Enforces file size limits and daily task quotas unless upgraded.",
    krynnAdvantage: "100% Client-side WebAssembly processing. Zero server uploads, zero task caps, zero watermarks, and complete privacy.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf", "unlock-pdf", "organize-pdf-pages"]
  },
  "smallpdf-alternative": {
    slug: "smallpdf-alternative",
    competitor: "Smallpdf",
    title: "Best Free Smallpdf Alternative 2026 — Unlimited Tasks, No Sign-up",
    description: "Tired of Smallpdf's 2-task per day free limit? Krynn Tools provides 20+ PDF utilities with zero daily caps, zero login requirements, and instant execution.",
    badge: "Unlimited PDF Tools",
    limitsCompetitor: "Strict 2-task daily limit for free users. Forces paid subscription for batch file processing and document conversion.",
    krynnAdvantage: "Unlimited daily uses for life. Process unlimited documents without creating an account or paying a subscription fee.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf", "pdf-to-jpg"]
  },
  "pdf24-alternative": {
    slug: "pdf24-alternative",
    competitor: "PDF24",
    title: "Best Free PDF24 Alternative 2026 — No Desktop Install Needed",
    description: "Need PDF24 features directly in your browser without downloading desktop software? Krynn Tools works instantly on Mac, Windows, iOS, and Android.",
    badge: "Cross-Platform PDF",
    limitsCompetitor: "Requires downloading heavy desktop software for offline execution or relies on slow web server queues.",
    krynnAdvantage: "Instant browser execution on any device without downloading or installing executable files.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf"]
  },
  "tinypng-alternative": {
    slug: "tinypng-alternative",
    competitor: "TinyPNG",
    title: "Best Free TinyPNG Alternative 2026 — Compress Unlimited PNGs & WebP",
    description: "Compress images without the 5MB file cap or 20-image batch limit of TinyPNG. Shrink PNG, WebP, and JPG files locally with lossy/lossless controls.",
    badge: "Image Compression",
    limitsCompetitor: "5MB max file size limit per image and max 20 images per batch for free users.",
    krynnAdvantage: "Compress unlimited images of any file size directly inside browser RAM with zero server upload.",
    recommendedToolSlugs: ["compress-image", "image-resizer", "crop-image", "convert-image"]
  },
  "removebg-alternative": {
    slug: "removebg-alternative",
    competitor: "Remove.bg",
    title: "Best Free Remove.bg Alternative 2026 — HD Export, No Watermark",
    description: "Remove background from photos without low-res preview restrictions or paid credits. Full resolution HD export powered by browser AI.",
    badge: "AI Background Eraser",
    limitsCompetitor: "Limits free exports to low-resolution preview quality. Requires paid credits for HD photo downloads.",
    krynnAdvantage: "100% free high-definition background removal exports with zero watermarks or credit tokens.",
    recommendedToolSlugs: ["remove-background", "compress-image", "image-resizer", "crop-image"]
  },
  "heic-converter-alternative": {
    slug: "heic-converter-alternative",
    competitor: "iMazing / Online HEIC Converters",
    title: "Best Free HEIC Converter Alternative 2026 — Batch Convert iPhone Photos",
    description: "Convert Apple HEIC photos to JPG/PNG locally on Windows and Android without uploading private family photos to cloud servers.",
    badge: "HEIC to JPG",
    limitsCompetitor: "Uploads personal photos to unknown cloud servers with slow download speeds.",
    krynnAdvantage: "Batch convert iPhone HEIC photos to JPG/PNG locally in browser memory with instant zip downloads.",
    recommendedToolSlugs: ["heic-to-jpg", "convert-image", "compress-image"]
  },
  "grammarly-alternative": {
    slug: "grammarly-alternative",
    competitor: "Grammarly",
    title: "Best Free Grammarly Alternative 2026 — Private & Offline AI Writing",
    description: "Fix grammar, spelling, and sentence tone without sending your private documents, essays, or client emails to external AI servers.",
    badge: "AI Writing Assistant",
    limitsCompetitor: "Requires mandatory account creation and continuously sends keystrokes to remote servers.",
    krynnAdvantage: "100% private text analysis with zero data tracking, zero account logins, and instant execution.",
    recommendedToolSlugs: ["ai-essay-writer", "ai-paragraph-writer", "ai-summarizer", "ai-rephraser", "word-counter"]
  },
  "iloveimg-alternative": {
    slug: "iloveimg-alternative",
    competitor: "iLoveIMG",
    title: "Best Free iLoveIMG Alternative 2026 — Fast Image Tools No Signup",
    description: "Resize, crop, convert, compress, and edit images in your web browser with zero popups, zero ad bloat, and zero file limits.",
    badge: "Image Editing Suite",
    limitsCompetitor: "Heavy ad popups, strict batch processing limits, and server upload requirements.",
    krynnAdvantage: "Clean, ad-light interface with client-side WebAssembly image processing.",
    recommendedToolSlugs: ["compress-image", "image-resizer", "crop-image", "convert-image", "svg-optimizer"]
  },
  "ezgif-alternative": {
    slug: "ezgif-alternative",
    competitor: "Ezgif",
    title: "Best Free Ezgif Alternative 2026 — Modern UI & Fast Graphics Tools",
    description: "Modern, responsive alternative to Ezgif. Crop, resize, and convert WebP, GIF, PNG, and SVG graphics without clunky interfaces.",
    badge: "Modern Graphics Tools",
    limitsCompetitor: "Outdated 2010 interface, slow processing steps, and frequent server timeouts.",
    krynnAdvantage: "Modern, responsive UI with real-time live preview and instant local canvas export.",
    recommendedToolSlugs: ["convert-image", "crop-image", "image-resizer", "svg-optimizer"]
  },
  "pdf-candy-alternative": {
    slug: "pdf-candy-alternative",
    competitor: "PDF Candy",
    title: "Best Free PDF Candy Alternative 2026 — No Task Timeouts",
    description: "Convert and manage PDF files without waiting for 1-hour hourly task cooldowns or purchasing premium licenses.",
    badge: "Unlimited PDF Utility",
    limitsCompetitor: "Imposes 1-hour hourly wait limit between free PDF tasks.",
    krynnAdvantage: "Zero waiting periods, zero countdown timers, and immediate batch processing.",
    recommendedToolSlugs: ["compress-pdf", "pdf-to-word", "add-page-numbers", "ocr-pdf"]
  }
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
    <div className="min-h-screen bg-background text-foreground py-10">
      <div className="container-app space-y-10">
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft size={14} /> Back to All Tools
        </Link>

        {/* Hero Banner */}
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 relative overflow-hidden shadow-sm">
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <Sparkle size={14} />
              {data.badge}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
              {data.title}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {data.description}
            </p>
          </div>
        </div>

        {/* Comparison Matrix Table */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Why Switch to Krynn Tools?</h2>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                  <th className="p-4 font-semibold">Feature & Privacy Guarantee</th>
                  <th className="p-4 font-semibold text-rose-500">{data.competitor}</th>
                  <th className="p-4 font-semibold text-emerald-500">Krynn Tools (Recommended)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-foreground">
                <tr>
                  <td className="p-4 font-medium">File Privacy & Security</td>
                  <td className="p-4 text-muted-foreground flex items-center gap-1.5 text-xs sm:text-sm">
                    <X size={16} className="text-rose-500 shrink-0" /> Uploads files to remote servers
                  </td>
                  <td className="p-4 font-semibold text-emerald-500 flex items-center gap-1.5 text-xs sm:text-sm">
                    <Check size={16} className="text-emerald-500 shrink-0" /> 100% In-browser WebAssembly (Zero uploads)
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Task & Usage Limits</td>
                  <td className="p-4 text-muted-foreground flex items-center gap-1.5 text-xs sm:text-sm">
                    <X size={16} className="text-rose-500 shrink-0" /> {data.limitsCompetitor}
                  </td>
                  <td className="p-4 font-semibold text-emerald-500 flex items-center gap-1.5 text-xs sm:text-sm">
                    <Check size={16} className="text-emerald-500 shrink-0" /> Unlimited daily tasks & unlimited file size
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Account & Sign-up</td>
                  <td className="p-4 text-muted-foreground flex items-center gap-1.5 text-xs sm:text-sm">
                    <X size={16} className="text-rose-500 shrink-0" /> Forces email registration or subscription
                  </td>
                  <td className="p-4 font-semibold text-emerald-500 flex items-center gap-1.5 text-xs sm:text-sm">
                    <Check size={16} className="text-emerald-500 shrink-0" /> Zero signup required — Use instantly
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium">Watermarks & Fees</td>
                  <td className="p-4 text-muted-foreground flex items-center gap-1.5 text-xs sm:text-sm">
                    <X size={16} className="text-rose-500 shrink-0" /> Adds watermarks or paywalls
                  </td>
                  <td className="p-4 font-semibold text-emerald-500 flex items-center gap-1.5 text-xs sm:text-sm">
                    <Check size={16} className="text-emerald-500 shrink-0" /> 100% Free forever (No hidden fees)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommended Free Tools */}
        <div className="space-y-4 pt-4">
          <h2 className="text-2xl font-bold text-foreground">Recommended Free Alternatives</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedTools.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.categorySlug}/${t.slug}`}
                className="group flex flex-col justify-between p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <KrynnIcon name={t.icon} size={20} weight="duotone" color="var(--color-primary)" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                      {t.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {t.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-primary">
                  <span>Open Free Utility</span>
                  <CaretRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
