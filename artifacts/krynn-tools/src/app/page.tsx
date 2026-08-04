import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { categories, getPopularTools, searchTools, tools } from "@/lib/tools";
import { TrendingToolsSection } from "@/components/home/TrendingToolsSection";
import KrynnIcon from "@/components/KrynnIcon";
import AdSlot from "@/components/AdSlot";
import {
  MagnifyingGlass,
  Star,
  Lightning,
  CheckCircle,
  Lock,
  Shield,
  CaretRight,
  CaretDown,
  X,
  ArrowRight,
  Sparkle,
} from "@/components/common/KrynnIcon";

function getToolCountForCategory(slug: string) {
  return tools.filter((t) => t.categorySlug === slug).length;
}

const GUARANTEES = [
  { icon: Shield, title: "100% In-Browser", desc: "Files process locally in WebAssembly. Zero uploads to external servers.", color: "#10b981" },
  { icon: Lightning, title: "Instant Execution", desc: "No queue waiting or server latency. Immediate processing and downloads.", color: "#ef4444" },
  { icon: Lock, title: "100% Free & Unlimited", desc: "No paywalls, hidden subscriptions, file size caps, or watermarks.", color: "#a855f7" },
];

const POPULAR_SEARCH_TAGS = [
  "Compress PDF", "Remove Background", "JSON Formatter", "QR Code",
  "Resume Builder", "Image Upscaler", "Grammar Fixer", "File Converter",
];

const FREQUENT_QUESTIONS = [
  {
    q: "Is Krynn Tools completely free to use?",
    a: "Yes. Every tool on Krynn Tools is 100% free with no hidden fees, subscriptions, usage limits, or watermarks."
  },
  {
    q: "Are my files uploaded to your servers?",
    a: "No. All PDF processing, image editing, conversion, and developer utilities run client-side directly in your browser. Your files never leave your device."
  },
  {
    q: "Do I need to create an account or sign up?",
    a: "No signup or registration is required. You can use any tool instantly without providing an email address or password."
  },
  {
    q: "What types of tools are available?",
    a: "We offer 140+ tools spanning PDF manipulation, Image processing, Text editing, Developer utilities, Web design generators, Calculators, Security utilities, and AI Writing assistants."
  },
  {
    q: "Does Krynn Tools work on mobile devices?",
    a: "Yes. The entire site and all tools are fully responsive and optimized for mobile phones, tablets, and desktop computers."
  }
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global Ctrl + K / Cmd + K shortcut to focus search input
  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const results = useMemo(
    () => (query.length > 0 ? searchTools(query) : []),
    [query]
  );

  const popularTools = getPopularTools(6);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && results.length > 0) {
        e.preventDefault();
        const first = results[0];
        window.location.href = `/${first.categorySlug}/${first.slug}`;
      }
    },
    [results]
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="overflow-x-hidden relative bg-background text-foreground">

      {/* ═══════════ SECTION 1: HERO ═══════════ */}
      <section className="py-10 sm:py-14 lg:py-16 relative overflow-hidden bg-background">
        <div
          className="absolute pointer-events-none opacity-20 blur-[120px] -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full"
          style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="container-app relative z-10 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="flex justify-center mb-4">
            <span className="badge badge-primary uppercase tracking-wider text-xs font-semibold badge-shimmer">
              <Star size={13} weight="fill" />
              140+ Free In-Browser Tools
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight max-w-3xl mx-auto text-foreground">
            All-in-One Online Tools.{" "}
            <span className="text-primary">Fast. Private. Free.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-muted-foreground mt-3.5 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Free collection of PDF, image, developer, converter, and AI writing tools. Everything processes privately inside your browser.
          </p>

          {/* Technical Trust Pillars */}
          <div className="flex items-center justify-center gap-2 mt-5 max-w-full overflow-x-auto no-scrollbar py-1">
            {[
              { Icon: Shield, label: "100% Client-Side", sub: "No Server Uploads" },
              { Icon: Lightning, label: "Instant Execution", sub: "Zero Queue Wait" },
              { Icon: CheckCircle, label: "No Signup", sub: "Free Forever" },
            ].map(({ Icon, label, sub }) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-xs font-medium bg-muted/60 border border-border rounded-xl px-3 py-1.5 shrink-0">
                <Icon size={14} weight="fill" className="text-primary shrink-0" />
                <span className="font-bold text-foreground">{label}</span>
                <span className="text-[10px] text-muted-foreground hidden sm:inline">({sub})</span>
              </span>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative max-w-2xl mx-auto mt-7 z-20" ref={searchRef}>
            <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search 140+ free tools..."
              aria-label="Search tools"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pr-14 sm:pr-16 py-3.5 sm:py-4 rounded-2xl bg-card border border-border text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-4 focus:ring-primary/10 focus:outline-none transition-all shadow-xl"
              style={{ paddingLeft: "3.5rem" }}
            />
            {query ? (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-muted hover:bg-border text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
                aria-label="Clear search"
              >
                <X size={15} weight="bold" />
              </button>
            ) : (
              <kbd
                onClick={() => searchInputRef.current?.focus()}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-muted border border-border text-[11px] font-mono text-muted-foreground cursor-pointer hover:border-primary/40 transition-colors"
              >
                ⌘K
              </kbd>
            )}
            {results.length > 0 && (
              <div className="absolute top-full mt-2 w-full text-left rounded-2xl border border-border bg-card overflow-hidden shadow-2xl z-50">
                {results.slice(0, 8).map((tool) => {
                  const cat = categories.find((c) => c.slug === tool.categorySlug);
                  const color = cat?.color ?? "#ef4444";
                  return (
                    <Link
                      key={tool.slug}
                      href={`/${tool.categorySlug}/${tool.slug}`}
                      onClick={() => setQuery("")}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors"
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}18` }}
                      >
                        <KrynnIcon name={tool.icon} size={18} weight="duotone" color={color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{tool.name}</div>
                        <div className="text-xs text-muted-foreground">{tool.category}</div>
                      </div>
                      <CaretRight size={14} className="text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clean Popular Tag Cloud */}
          <div className="flex flex-wrap items-center gap-2 justify-center mt-5 py-1">
            <span className="text-xs font-semibold text-muted-foreground mr-1">Popular:</span>
            {POPULAR_SEARCH_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setQuery(tag)}
                className="px-3 py-1 rounded-full text-xs font-medium border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary transition-all cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ AD 1 ═══════════ */}
      <div className="py-2 bg-background">
        <AdSlot position="in-content" />
      </div>

      {/* ═══════════ SECTION 2: BROWSE BY CATEGORY (Surface Background) ═══════════ */}
      <section id="categories" className="section-spacing bg-surface border-y border-border">
        <div className="container-app">
          <span className="section-label">TOOL CATEGORIES</span>
          <h2 className="text-center">Browse 140+ Tools by Category</h2>
          <p className="text-center text-muted-foreground mt-2 mb-10 max-w-xl mx-auto text-sm">
            Select a category to explore all specialized browser utilities.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {categories.map((cat) => {
              const count = getToolCountForCategory(cat.slug);
              return (
                <Link
                  key={cat.slug}
                  href={`/${cat.slug}`}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-border bg-card hover:border-primary/30 hover:-translate-y-1 transition-all duration-200 group shadow-sm"
                >
                  <div>
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105 shrink-0"
                      style={{ background: `${cat.color}15` }}
                    >
                      <KrynnIcon name={cat.icon} size={22} weight="duotone" color={cat.color} />
                    </div>
                    <h3 className="font-bold text-base mb-1.5 group-hover:text-primary transition-colors text-foreground">{cat.name}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-4">{cat.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-border/60">
                    <span
                      className="badge text-[11px] font-semibold"
                      style={{ background: `${cat.color}12`, color: cat.color, borderColor: `${cat.color}25` }}
                    >
                      {count} Tools
                    </span>
                    <CaretRight size={14} className="text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 3: FEATURED TOOLS (Canvas Background) ═══════════ */}
      <section id="popular" className="section-spacing bg-background">
        <div className="container-app">
          <span className="section-label">FEATURED TOOLS</span>
          <h2 className="text-center">Most Used Tools</h2>
          <p className="text-center text-muted-foreground mt-2 mb-10 max-w-xl mx-auto text-sm">
            Hand-picked tools used by thousands of students and professionals daily.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularTools.map((tool) => {
              const cat = categories.find((c) => c.slug === tool.categorySlug);
              const color = cat?.color ?? "#ef4444";
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.categorySlug}/${tool.slug}`}
                  className="tool-card flex flex-col justify-between p-6 rounded-2xl border border-border bg-card hover:border-primary/30 hover:-translate-y-1 transition-all duration-200 group shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center"
                        style={{ background: `${color}18` }}
                      >
                        <KrynnIcon name={tool.icon} size={22} weight="duotone" color={color} />
                      </div>
                      <span className="badge badge-muted text-[11px]">
                        {tool.category.replace(" Tools", "")}
                      </span>
                    </div>
                    <h3 className="font-bold text-base mb-2 group-hover:text-primary transition-colors text-foreground">{tool.name}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 overflow-hidden text-ellipsis mb-6">{tool.description}</p>
                  </div>
                  <span className="use-tool-link pt-3 border-t border-border/50">
                    Use Tool <ArrowRight size={13} weight="bold" className="arrow-icon" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <button
              onClick={() => {
                const el = document.getElementById("categories");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-primary"
            >
              <Lightning size={18} weight="fill" /> View All 140+ Tools
            </button>
          </div>
        </div>
      </section>

      {/* ═══════════ AD 2 ═══════════ */}
      <div className="py-2 bg-background">
        <AdSlot position="in-content" />
      </div>

      {/* ═══════════ SECTION 4: TECHNICAL PRIVACY GUARANTEES (Surface Background) ═══════════ */}
      <section className="section-spacing bg-surface border-y border-border">
        <div className="container-app max-w-5xl mx-auto">
          <span className="section-label">TECHNICAL GUARANTEES</span>
          <h2 className="text-center">Built for Speed & Privacy</h2>
          <p className="text-center text-muted-foreground mt-2 mb-10 max-w-2xl mx-auto text-sm">
            Every tool is engineered to run client-side for maximum performance and confidentiality.
          </p>

          <div className="grid sm:grid-cols-3 gap-5">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div key={g.title} className="p-6 rounded-2xl border border-border bg-card hover:border-primary/20 transition-all duration-200">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${g.color}15` }}
                  >
                    <Icon size={24} weight="duotone" color={g.color} />
                  </div>
                  <h3 className="font-bold text-base mb-2 text-foreground">{g.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{g.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 5: FREQUENTLY ASKED QUESTIONS (Canvas Background) ═══════════ */}
      <section className="section-spacing bg-background">
        <div className="container-app max-w-3xl mx-auto">
          <span className="section-label">FAQ</span>
          <h2 className="text-center mb-2">Frequently Asked Questions</h2>
          <p className="text-center text-muted-foreground mb-8 text-sm">
            Everything you need to know about using Krynn Tools.
          </p>

          <div className="space-y-3">
            {FREQUENT_QUESTIONS.map((item, idx) => (
              <details key={idx} className="group border border-border rounded-2xl p-4 bg-card transition-all [&[open]]:border-primary/30">
                <summary className="cursor-pointer font-bold text-sm sm:text-base flex justify-between items-center text-foreground select-none">
                  {item.q}
                  <CaretDown size={16} className="text-muted-foreground group-open:rotate-180 transition-transform shrink-0 ml-2" />
                </summary>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-3 pt-3 border-t border-border/50">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          {/* FAQPage JSON-LD Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: FREQUENT_QUESTIONS.map((faq) => ({
                  "@type": "Question",
                  name: faq.q,
                  acceptedAnswer: { "@type": "Answer", text: faq.a },
                })),
              }),
            }}
          />
        </div>
      </section>

      {/* ═══════════ SECTION 6: CTA BAND (Brand Accent) ═══════════ */}
      <section className="band-brand section-spacing relative overflow-hidden">
        <div className="absolute w-[400px] h-[400px] rounded-full bg-white/5 -top-24 -right-24 pointer-events-none" aria-hidden="true" />
        <div className="container-app relative text-center max-w-2xl mx-auto">
          <h2 className="text-white">Ready to Get Started?</h2>
          <p className="text-white/90 mt-3 mb-8 text-sm sm:text-base leading-relaxed">
            Join thousands of users who rely on Krynn Tools every day. Free, fast, and no account required.
          </p>
          <button
            onClick={() => {
              const el = document.getElementById("categories");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 bg-white text-primary px-7 py-3 rounded-full font-bold text-sm sm:text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <Lightning size={18} weight="fill" /> Explore All 140+ Tools
          </button>
        </div>
      </section>

      <AdSlot position="mobile-anchor" />
    </div>
  );
}
