import { Link } from "wouter";
import { tools } from "@/lib/tools";

const TOOL_COUNT = tools.length;

const COMPARE_DATA = [
  {
    feature: "Price",
    krynn: "100% Free — always",
    competitor: "Freemium — $12/mo for Premium, $15/mo for Business",
    winner: "krynn",
  },
  {
    feature: "Sign-up required",
    krynn: "No sign-up ever",
    competitor: "Required for all features",
    winner: "krynn",
  },
  {
    feature: "Grammar & spell check",
    krynn: "Yes — AI-powered",
    competitor: "Yes — industry standard",
    winner: "none",
  },
  {
    feature: "Sentence rewriting",
    krynn: "Yes — paragraph rewriter",
    competitor: "Yes — tone detection + rewrites",
    winner: "competitor",
  },
  {
    feature: "Summarization",
    krynn: "Yes — text summarizer",
    competitor: "No built-in summarizer",
    winner: "krynn",
  },
  {
    feature: "Blog post generation",
    krynn: "Yes — AI blog post generator",
    competitor: "No (separate product: Jasper)",
    winner: "krynn",
  },
  {
    feature: "Tone changer",
    krynn: "Yes — professional to casual",
    competitor: "Yes — tone detection + suggestions",
    winner: "competitor",
  },
  {
    feature: "Plagiarism checker",
    krynn: "Available",
    competitor: "Premium only ($12/mo)",
    winner: "none",
  },
  {
    feature: "Browser extension",
    krynn: "PWA (works in any browser)",
    competitor: "Yes — Chrome, Firefox, Safari, Edge",
    winner: "competitor",
  },
  {
    feature: "Privacy",
    krynn: "Client-side processing where possible",
    competitor: "Server-based processing",
    winner: "krynn",
  },
  {
    feature: "Additional tools",
    krynn: `${TOOL_COUNT} PDF, image, developer, calculator tools`,
    competitor: "Grammar+writing only",
    winner: "krynn",
  },
];

const KRYNN_WRITING_TOOLS = [
  { name: "Grammar Check", href: "/ai-writing/grammar-checker" },
  { name: "Paraphrasing Tool", href: "/ai-writing/paraphrasing-tool" },
  { name: "Text Summarizer", href: "/ai-writing/summarizer" },
  { name: "Paragraph Rewriter", href: "/ai-writing/paragraph-rewriter" },
  { name: "Sentence Expander", href: "/ai-writing/sentence-expander" },
  { name: "Blog Post Generator", href: "/ai-writing/blog-post-generator" },
  { name: "Tone Changer", href: "/ai-writing/tone-changer" },
  { name: "Cover Letter Generator", href: "/ai-writing/cover-letter-generator" },
];

export default function GrammarlyAlternativePage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Hero */}
      <section className="border-b border-[var(--color-border)] bg-gradient-to-br from-[var(--color-primary)]/8 via-[var(--color-background)] to-[var(--color-muted)]">
        <div className="container-app py-16 text-center max-w-3xl mx-auto">
          <nav className="flex items-center justify-center gap-2 text-sm text-[var(--color-muted-foreground)] mb-6">
            <Link href="/" className="hover:text-[var(--color-primary)] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[var(--color-foreground)]">Grammarly Alternative</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-sm font-semibold mb-6 border border-[var(--color-primary)]/20">
            Free · No Signup · No Paywall
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--color-foreground)] mb-5 tracking-tight">
            Best Free <span className="text-[var(--color-primary)]">Grammarly Alternative</span> — No Signup Required
          </h1>
          <p className="text-lg text-[var(--color-muted-foreground)] mb-8 leading-relaxed">
            Need grammar checking, paraphrasing, or AI writing help without paying for Grammarly Premium? Krynn Tools offers free grammar checking, paragraph rewriting, text summarization, and AI content generation — all without creating an account. Plus {TOOL_COUNT} total free tools for PDFs, images, and development.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/ai-writing" className="btn-primary px-8 py-3 text-base">
              Try Free Writing Tools →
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
              { value: "10+", label: "Writing Tools" },
              { value: String(TOOL_COUNT), label: "Total Tools" },
              { value: "$0", label: "Forever" },
              { value: "0", label: "Signups Needed" },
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
          Krynn Tools vs Grammarly — Feature Comparison
        </h2>
        <p className="text-center text-[var(--color-muted-foreground)] mb-10 max-w-2xl mx-auto">
          Side-by-side comparison of features that matter most when choosing a free Grammarly alternative.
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
                  Grammarly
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

      {/* Writing Tools grid */}
      <section className="bg-[var(--color-muted)] border-t border-[var(--color-border)]">
        <div className="container-app py-16">
          <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-3">
            All Free AI Writing Tools
          </h2>
          <p className="text-center text-[var(--color-muted-foreground)] mb-10">
            Grammar checking, paraphrasing, summarization, and content generation — all free and no signup.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {KRYNN_WRITING_TOOLS.map(tool => (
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
            <Link href="/ai-writing" className="btn-primary px-8 py-3">
              View All Writing Tools →
            </Link>
          </div>
        </div>
      </section>

      {/* Why switch */}
      <section className="container-app py-16">
        <h2 className="text-3xl font-bold text-center text-[var(--color-foreground)] mb-10">
          Why Choose Krynn Tools Over Grammarly?
        </h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {[
            {
              title: "No Signup Required",
              desc: "Grammarly requires creating an account to use even basic features. Krynn Tools lets you check grammar, rewrite sentences, and generate content immediately — no email, no password, no onboarding.",
              icon: "🔓",
            },
            {
              title: "No Paywall for Useful Features",
              desc: "Grammarly locks tone detection, plagiarism checking, and full-sentence rewrites behind a $12/month Premium plan. Krynn Tools offers grammar checking, paraphrasing, and summarization completely free.",
              icon: "💸",
            },
            {
              title: `${TOOL_COUNT} Free Tools Included`,
              desc: "Beyond writing, Krynn Tools includes PDF compressors, image editors, JSON formatters, password generators, and dozens more utilities — all free, no signup needed.",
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
                q: "Is Krynn Tools really a free Grammarly alternative?",
                a: "Yes. Krynn Tools offers grammar checking, paraphrasing, summarization, and AI writing tools completely free. You do not need to sign up, subscribe, or enter payment information. All writing tools are available immediately.",
              },
              {
                q: "Does Krynn Tools have a browser extension like Grammarly?",
                a: "Not yet. Krynn Tools works as a progressive web app (PWA) in any browser. You can use our writing tools by visiting the website — no extension installation needed. For on-the-go grammar checking, keep the tab open alongside your editor.",
              },
              {
                q: "Can Krynn Tools detect tone like Grammarly?",
                a: "Yes. Our tone changer and paraphrasing tool can adjust writing between professional, casual, friendly, and formal tones. You paste your text, select the target tone, and get rewritten output instantly.",
              },
              {
                q: "Is my writing data private when using Krynn Tools?",
                a: "Your text is processed and never permanently stored. For AI-powered tools that require API calls, your text is processed temporarily and not retained. For client-side tools like the word counter, nothing is transmitted at all.",
              },
              {
                q: "What is the best free alternative to Grammarly Premium?",
                a: "Krynn Tools is a strong free alternative, especially if you need grammar checking plus additional features like text summarization, blog post generation, and a full suite of non-writing tools (PDF, image, developer). Unlike Grammarly Premium which costs $12/month, Krynn Tools is 100% free with no paywalls.",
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
            Try the Best Free Grammarly Alternative
          </h2>
          <p className="text-[var(--color-muted-foreground)] mb-8">
            No signup. No paywall. Just free writing tools that work.
          </p>
          <Link href="/ai-writing" className="btn-primary px-10 py-4 text-base">
            Start Writing Free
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
            name: "Best Free Grammarly Alternative 2026 — No Signup Required",
            description:
              "Krynn Tools is the best free Grammarly alternative. Grammar checking, paraphrasing, summarization, and AI writing tools. No signup, no paywall, 100% free.",
            url: "https://www.krynntools.online/grammarly-alternative",
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://www.krynntools.online" },
                { "@type": "ListItem", position: 2, name: "Grammarly Alternative", item: "https://www.krynntools.online/grammarly-alternative" },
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
                name: "Is Krynn Tools really a free Grammarly alternative?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Krynn Tools offers grammar checking, paraphrasing, summarization, and AI writing tools completely free with no signup or subscription required.",
                },
              },
              {
                "@type": "Question",
                name: "What is the best free alternative to Grammarly Premium?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Krynn Tools is a strong free alternative, offering grammar checking plus text summarization, blog post generation, and a full suite of PDF, image, and developer tools — all free with no paywalls.",
                },
              },
              {
                "@type": "Question",
                name: "Does Krynn Tools have a browser extension like Grammarly?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Not yet. Krynn Tools works as a PWA in any browser. Visit the website to use writing tools — no extension installation needed.",
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}
