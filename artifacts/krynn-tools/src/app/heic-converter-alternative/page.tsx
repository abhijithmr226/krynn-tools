import { Link } from "wouter";
import { tools } from "@/lib/tools";

const TOOL_COUNT = tools.length;

const COMPARE_DATA = [
  {
    feature: "Price",
    krynn: "100% Free — always",
    competitor: "Freemium — limits on free tier",
    winner: "krynn",
  },
  {
    feature: "File size limit",
    krynn: "No limits (browser RAM only)",
    competitor: "Free: 50-200 MB max per file",
    winner: "krynn",
  },
  {
    feature: "Privacy",
    krynn: "Files never leave your device",
    competitor: "Files uploaded to cloud servers",
    winner: "krynn",
  },
  {
    feature: "Sign-up required",
    krynn: "No sign-up ever",
    competitor: "Required for files over certain size",
    winner: "krynn",
  },
  {
    feature: "Batch conversion",
    krynn: "Yes — unlimited batch",
    competitor: "Limited on free plans",
    winner: "krynn",
  },
  {
    feature: "Conversion speed",
    krynn: "Instant (local processing)",
    competitor: "Depends on upload speed + queue",
    winner: "krynn",
  },
  {
    feature: "Output formats",
    krynn: "JPG, PNG",
    competitor: "JPG, PNG, sometimes more",
    winner: "none",
  },
  {
    feature: "Works offline",
    krynn: "Yes — fully client-side",
    competitor: "No — requires internet",
    winner: "krynn",
  },
  {
    feature: "EXIF preservation",
    krynn: "Yes",
    competitor: "Varies by provider",
    winner: "krynn",
  },
  {
    feature: "Watermark on output",
    krynn: "No watermark",
    competitor: "Some add watermarks on free tier",
    winner: "krynn",
  },
];

const COMPETITOR_TOOLS = [
  { name: "Convert HEIC to JPG", href: "/image/heic-converter" },
  { name: "Compress Image", href: "/image/compress-image" },
  { name: "WEBP Converter", href: "/image/webp-converter" },
  { name: "Resize Image", href: "/image/resize-image" },
  { name: "PNG to JPG", href: "/image/png-to-jpg" },
  { name: "JPG to PNG", href: "/image/jpg-to-png" },
  { name: "SVG to PNG", href: "/image/svg-to-png" },
  { name: "Remove Background", href: "/image/remove-background" },
];

export default function HeicConverterAlternativePage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Hero */}
      <section className="border-b border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary)]/8 via-[var(--color-background)] to-[var(--color-muted)]">
        <div className="container-app py-16 text-center max-w-3xl mx-auto">
          <nav className="flex items-center justify-center gap-2 text-sm text-[var(--color-muted-foreground)] mb-6">
            <Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[var(--color-foreground)]">HEIC Converter Alternative</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-sm font-semibold mb-6 border border-[var(--color-primary)]/20">
            Free · No Upload · No Sign-up
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--color-foreground)] mb-5 tracking-tight">
            Best Free <span className="text-[var(--color-primary)]">HEIC Converter Alternative</span> — No Upload
          </h1>
          <p className="text-lg text-[var(--color-muted-foreground)] mb-8 leading-relaxed">
            FreeConvert, CloudConvert, and HEICtoJPEG all upload your photos to their servers. Krynn Tools converts HEIC to JPG entirely in your browser — your photos never leave your device. No signup, no limits, no watermark.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/image/heic-converter" className="btn-primary px-8 py-3 text-base">
              Convert HEIC Free Now →
            </Link>
            <a href="#compare" className="btn-secondary px-8 py-3 text-base">
              See Comparison
            </a>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-muted)]">
        <div className="container-app py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "15+", label: "Image Tools" },
              { value: String(TOOL_COUNT), label: "Total Tools" },
              { value: "$0", label: "Forever" },
              { value: "0", label: "Uploads Required" },
            ].map(s => (
              <div key={s.label}>
                <div className="text-2xl font-extrabold text-[var(--color-primary)]">{s.value}</div>
                <div className="text-sm text-[var(--color-muted-foreground)] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <section id="compare" className="container-app py-16">
        <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-3">
          Krynn Tools vs Other HEIC Converters — Feature Comparison
        </h2>
        <p className="text-center text-[var(--color-muted-foreground)] mb-10 max-w-2xl mx-auto">
          Side-by-side comparison of features that matter most when choosing a HEIC to JPG converter.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[var(--color-border)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-muted)] border-b border-[var(--color-border)]">
                <th className="text-left px-6 py-4 font-bold text-[var(--color-foreground)]">Feature</th>
                <th className="px-6 py-4 font-bold text-[var(--color-primary)] text-center">
                  ✦ Krynn Tools
                </th>
                <th className="px-6 py-4 font-bold text-[var(--color-muted-foreground)] text-center">
                  FreeConvert / CloudConvert
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_DATA.map((row, i) => (
                <tr
                  key={row.feature}
                  className={`border-b border-[var(--color-border)] last:border-0 ${i % 2 === 0 ? "bg-[var(--color-background)]" : "bg-[var(--color-muted)]/40"}`}
                >
                  <td className="px-6 py-4 font-semibold text-[var(--color-foreground)]">{row.feature}</td>
                  <td className={`px-6 py-4 text-center ${row.winner === "krynn" ? "text-[var(--color-success)] font-medium" : "text-[var(--color-foreground)]"}`}>
                    {row.winner === "krynn" && <span className="mr-1">✓</span>}{row.krynn}
                  </td>
                  <td className={`px-6 py-4 text-center ${row.winner === "competitor" ? "text-[var(--color-success)] font-medium" : "text-[var(--color-muted-foreground)]"}`}>
                    {row.winner === "competitor" && <span className="mr-1">✓</span>}{row.competitor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Image Tools grid */}
      <section className="bg-[var(--color-muted)] border-t border-[var(--color-border)]">
        <div className="container-app py-16">
          <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-3">
            All Image Tools — Free & Private
          </h2>
          <p className="text-center text-[var(--color-muted-foreground)] mb-10">
            Everything you need to convert, compress, resize, and edit images — all in your browser.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {COMPETITOR_TOOLS.map(tool => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/5 transition-all text-center group"
              >
                <span className="text-sm font-semibold text-[var(--color-foreground)] group-hover:text-[var(--color-primary)] transition-colors leading-snug">
                  {tool.name}
                </span>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/image" className="btn-primary px-8 py-3">
              View All Image Tools →
            </Link>
          </div>
        </div>
      </section>

      {/* Why switch */}
      <section className="container-app py-16">
        <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-10">
          Why Choose Krynn Tools Over FreeConvert or CloudConvert?
        </h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            {
              title: "Your Photos Stay Private",
              desc: "Every other HEIC converter uploads your photos to their cloud servers for processing. Krynn Tools keeps your photos in your browser — nothing is ever transmitted over the network.",
              icon: "🔒",
            },
            {
              title: "No File Size Limits",
              desc: "FreeConvert limits free conversions to 50-200MB files. Krynn Tools has no file size limits — the only limit is your device's available memory.",
              icon: "⚡",
            },
            {
              title: `${TOOL_COUNT} Free Tools Included`,
              desc: `Beyond HEIC conversion, Krynn Tools packs ${TOOL_COUNT} free tools across image editing, PDF, developer, AI writing, and more — all free.`,
              icon: "🛠️",
            },
          ].map(item => (
            <div key={item.title} className="p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)]">
              <div className="text-3xl mb-4">{item.icon}</div>
              <h3 className="font-bold text-[var(--color-foreground)] mb-2">{item.title}</h3>
              <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[var(--color-muted)] border-t border-[var(--color-border)]">
        <div className="container-app py-16 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Do I need to upload my HEIC photos to convert them?",
                a: "Not with Krynn Tools. Your HEIC photos are decoded and converted entirely in your browser using the Canvas API. No data is sent to any server — your photos stay on your device the entire time.",
              },
              {
                q: "Why can't I open HEIC files on Windows?",
                a: "Windows does not natively support Apple's HEIC format without purchasing the HEIF Image Extensions from the Microsoft Store. Krynn Tools works entirely in your browser, bypassing the need for any Windows extensions or additional software.",
              },
              {
                q: "Is there a limit on how many HEIC files I can convert?",
                a: "No. You can convert as many HEIC photos as you need — there are no daily limits, no file size caps, and no conversion quotas. The only limit is your browser's available memory.",
              },
              {
                q: "Does Krynn Tools preserve photo quality and metadata?",
                a: "Yes. The tool preserves EXIF data (date, camera settings, GPS coordinates) during conversion. JPG output uses adjustable quality, and PNG output is lossless.",
              },
              {
                q: "Can I convert HEIC photos from my iPhone directly?",
                a: "Yes. Transfer your HEIC photos from your iPhone to your computer (via USB, AirDrop, or iCloud), then drag them into the converter. The conversion happens locally and instantly.",
              },
            ].map(({ q, a }) => (
              <details key={q} className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
                <summary className="cursor-pointer px-6 py-4 font-semibold text-sm text-[var(--color-foreground)] flex items-center justify-between list-none">
                  {q}
                  <span className="text-[var(--color-muted-foreground)] group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <p className="px-6 pb-5 text-sm text-[var(--color-muted-foreground)] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary)]/8 to-[var(--color-muted)]">
        <div className="container-app py-16 text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-[var(--color-foreground)] mb-4">
            Convert HEIC to JPG Free — No Upload, No Signup
          </h2>
          <p className="text-[var(--color-muted-foreground)] mb-8">
            Your photos stay on your device. No limits. No watermark. Just free conversion.
          </p>
          <Link href="/image/heic-converter" className="btn-primary px-10 py-4 text-base">
            Convert Your HEIC Photos Free
          </Link>
        </div>
      </section>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Best Free HEIC Converter Alternative 2026 — Krynn Tools",
            description:
              "Krynn Tools is the best free alternative to FreeConvert and CloudConvert for HEIC to JPG conversion. No file uploads, no signup, 100% private browser processing.",
            url: "https://www.krynntools.online/heic-converter-alternative",
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.krynntools.online" },
                { "@type": "ListItem", position: 2, name: "HEIC Converter Alternative", item: "https://www.krynntools.online/heic-converter-alternative" },
              ],
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Do I need to upload my HEIC photos to convert them?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Not with Krynn Tools. Your HEIC photos are decoded and converted entirely in your browser. No data is sent to any server.",
                },
              },
              {
                "@type": "Question",
                name: "Why can't I open HEIC files on Windows?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Windows does not natively support Apple's HEIC format. Krynn Tools bypasses this by converting HEIC files entirely in your browser without needing any Windows extensions.",
                },
              },
              {
                "@type": "Question",
                name: "Is there a limit on how many HEIC files I can convert?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No. There are no daily limits, no file size caps, and no conversion quotas. Convert as many HEIC photos as you need.",
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}
