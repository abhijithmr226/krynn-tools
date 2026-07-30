import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Link } from "wouter";
import { categories, getPopularTools, searchTools, tools } from "@/lib/tools";
import { useTheme } from "@/lib/theme-provider";
import KrynnIcon from "@/components/KrynnIcon";
import AdSlot from "@/components/AdSlot";
import TrustpilotBadge from "@/components/TrustpilotBadge";
import {
  MagnifyingGlass,
  Star,
  Lightning,
  CheckCircle,
  Lock,
  Shield,
  DeviceMobile,
  CaretRight,
  X,
  ArrowRight,
  Sparkle,
} from "@/components/common/KrynnIcon";

function getToolCountForCategory(slug: string) {
  return tools.filter((t) => t.categorySlug === slug).length;
}

const FEATURES = [
  { icon: Shield, title: "100% Private", desc: "Your files never leave your device. Zero server uploads, zero data collection.", color: "#10b981" },
  { icon: Lightning, title: "Blazing Fast", desc: "All processing happens inside your browser. No server queues or waiting.", color: "#ef4444" },
  { icon: Lock, title: "100% Free Forever", desc: "No paywalls, no premium tiers, no hidden limits. Every tool is free.", color: "#a855f7" },
  { icon: CheckCircle, title: "No Signups", desc: "Start instantly without creating an account or providing an email.", color: "#3b82f6" },
  { icon: Sparkle, title: "Zero File Limits", desc: "Process files of any size without artificial restrictions or watermarks.", color: "#f59e0b" },
  { icon: DeviceMobile, title: "Works Anywhere", desc: "Fully responsive browser tools for desktop, tablet, and mobile devices.", color: "#06b6d4" },
];

const STATS = [
  { value: "140+", label: "Free Tools" },
  { value: "0", label: "Signups Needed" },
  { value: "100%", label: "Private & Local" },
  { value: "100%", label: "Free Forever" },
];

const POPULAR_SEARCH_TAGS = [
  "Compress PDF", "Remove Background", "JSON Formatter", "QR Code",
  "Resume Builder", "Image Upscaler", "Grammar Fixer", "File Converter",
];

export default function HomePage() {
  const { dark } = useTheme();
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

      {/* ═══════════ SECTION 1: HERO (Canvas Background) ═══════════ */}
      <section className="py-12 sm:py-16 lg:py-20 relative overflow-hidden bg-background">
        {/* Subtle background gradient glow */}
        <div
          className="absolute pointer-events-none opacity-20 blur-[120px] -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[350px] rounded-full"
          style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="container-app relative z-10 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="flex justify-center mb-5">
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
          <p className="text-muted-foreground mt-4 max-w-xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed">
            Complete collection of PDF, image, developer, converter, and AI writing tools. Everything processes privately inside your browser.
          </p>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-2 mt-6 max-w-full overflow-x-auto no-scrollbar py-1">
            {[
              { Icon: Shield, label: "100% Private", sub: "No uploads" },
              { Icon: Lightning, label: "Blazing Fast", sub: "Instant results" },
              { Icon: CheckCircle, label: "Unlimited", sub: "No restrictions" },
              { Icon: DeviceMobile, label: "Works Offline", sub: "Browser based" },
            ].map(({ Icon, label, sub }) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-xs font-medium bg-muted/60 border border-border rounded-xl px-3 py-1.5 shrink-0">
                <Icon size={14} weight="fill" className="text-primary shrink-0" />
                <span className="font-bold text-foreground">{label}</span>
                <span className="text-[10px] text-muted-foreground hidden sm:inline">({sub})</span>
              </span>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative max-w-2xl mx-auto mt-8 z-20" ref={searchRef}>
            <MagnifyingGlass size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search 140+ free tools..."
              aria-label="Search tools"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-11 pr-14 sm:pr-16 py-3.5 sm:py-4 rounded-2xl bg-card border border-border text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all shadow-xl"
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

          {/* Popular Tag Cloud (8 high-intent tags) */}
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
            Select a category to view all specialized browser utilities.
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
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105"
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

      {/* ═══════════ SECTION 3: POPULAR TOOLS (Canvas Background) ═══════════ */}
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
                    <p className="text-xs text-muted-foreground leading-relaxed mb-6">{tool.description}</p>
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

      {/* ═══════════ SECTION 4: STATS (Surface Background) ═══════════ */}
      <section className="py-10 bg-surface border-y border-border">
        <div className="container-app">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {STATS.map((stat) => (
              <div key={stat.label} className="p-4 rounded-xl border border-border/60 bg-card">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1.5 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 5: WHY KRYNN TOOLS (Canvas Background) ═══════════ */}
      <section className="section-spacing bg-background">
        <div className="container-app max-w-5xl mx-auto">
          <span className="section-label">WHY KRYNN TOOLS</span>
          <h2 className="text-center">Built for Speed & Privacy</h2>
          <p className="text-center text-muted-foreground mt-2 mb-10 max-w-2xl mx-auto text-sm">
            Every tool is engineered to run client-side for maximum performance and confidentiality.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="p-6 rounded-2xl border border-border bg-card hover:border-primary/20 transition-all duration-200">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${f.color}15` }}
                  >
                    <Icon size={24} weight="duotone" color={f.color} />
                  </div>
                  <h3 className="font-bold text-base mb-2 text-foreground">{f.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 6: TESTIMONIALS (Surface Background) ═══════════ */}
      <section className="section-spacing bg-surface border-y border-border">
        <div className="container-app max-w-5xl mx-auto">
          <span className="section-label">USER TESTIMONIALS</span>
          <h2 className="text-center mb-2">Loved by Developers & Professionals</h2>
          <p className="text-center text-muted-foreground mb-10 text-sm max-w-xl mx-auto">
            What people say about using Krynn Tools for everyday file tasks.
          </p>

          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {[
              {
                quote: "The PDF compressor and Merger are lifesavers. No file size limits and zero wait time because it runs right in my browser.",
                author: "Sarah M.",
                role: "Graduate Researcher",
                initials: "SM",
                color: "#3b82f6",
              },
              {
                quote: "JSON Formatter and Base64 encoder are permanently pinned in my browser tabs. Lightning fast and completely private.",
                author: "Alex K.",
                role: "Full-Stack Developer",
                initials: "AK",
                color: "#ef4444",
              },
              {
                quote: "I use the background remover and image resizer for e-commerce product photos. Instant cutouts without expensive subscriptions.",
                author: "Elena R.",
                role: "E-Commerce Founder",
                initials: "ER",
                color: "#10b981",
              },
            ].map((t) => (
              <div key={t.author} className="p-6 rounded-2xl border border-border bg-card flex flex-col justify-between hover:-translate-y-1 transition-all duration-200">
                <div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={15} weight="fill" className="text-yellow-400" />
                    ))}
                  </div>
                  <blockquote className="text-xs sm:text-sm text-foreground leading-relaxed mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                    style={{ background: `${t.color}20`, color: t.color }}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-foreground">{t.author}</div>
                    <div className="text-[11px] text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <TrustpilotBadge className="justify-center" />
          </div>
        </div>
      </section>

      {/* ═══════════ SECTION 7: CTA BAND (Brand Accent) ═══════════ */}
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
