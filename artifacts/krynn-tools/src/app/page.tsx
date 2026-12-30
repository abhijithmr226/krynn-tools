import { useState, useMemo, useRef } from "react";
import { Link, useLocation } from "wouter";
import { categories, tools, getPopularTools, searchTools } from "@/lib/tools";
import { useWorkspace } from "@/lib/workspace-store";
import KrynnIcon from "@/components/KrynnIcon";
import JsonLd from "@/components/common/JsonLd";
import { SITE_URL, generateFaqSchema, generateItemListSchema } from "@/lib/seo";
import {
  MagnifyingGlass,
  ArrowRight,
  X,
  Lightning,
  ShieldCheck,
  LockKey,
  RocketLaunch,
  PushPin,
  ClockCounterClockwise,
  ListChecks,
  Trash,
  Plus,
  Minus,
} from "@phosphor-icons/react";

type WorkbenchTab = "pinned" | "recent" | "history";

const CATEGORY_COLORS: Record<string, { fg: string; bg: string; glow: string }> = {
  pdf: { fg: "#FF4D4F", bg: "rgba(255, 77, 79, 0.14)", glow: "rgba(255, 77, 79, 0.28)" },
  image: { fg: "#3B82F6", bg: "rgba(59, 130, 246, 0.14)", glow: "rgba(59, 130, 246, 0.28)" },
  text: { fg: "#10B981", bg: "rgba(16, 185, 129, 0.14)", glow: "rgba(16, 185, 129, 0.28)" },
  dev: { fg: "#A855F7", bg: "rgba(168, 85, 247, 0.14)", glow: "rgba(168, 85, 247, 0.28)" },
  calculators: { fg: "#22C55E", bg: "rgba(34, 197, 94, 0.14)", glow: "rgba(34, 197, 94, 0.28)" },
  security: { fg: "#F97316", bg: "rgba(249, 115, 22, 0.14)", glow: "rgba(249, 115, 22, 0.28)" },
  misc: { fg: "#8B5CF6", bg: "rgba(139, 92, 246, 0.14)", glow: "rgba(139, 92, 246, 0.28)" },
  "social-media": { fg: "#06B6D4", bg: "rgba(6, 182, 212, 0.14)", glow: "rgba(6, 182, 212, 0.28)" },
  "ai-writing": { fg: "#EC4899", bg: "rgba(236, 72, 153, 0.14)", glow: "rgba(236, 72, 153, 0.28)" },
  design: { fg: "#F59E0B", bg: "rgba(245, 158, 11, 0.14)", glow: "rgba(245, 158, 11, 0.28)" },
};

const FAQ_ITEMS = [
  {
    q: "Is Krynn Tools completely free to use?",
    a: "Yes. Every PDF, image, developer, calculator, security, and design utility on Krynn Tools is free to use with no paywalls, watermarks, or daily task counters.",
  },
  {
    q: "Are my files uploaded to your servers?",
    a: "No. Core tools run directly inside your browser memory using modern Web APIs and WebAssembly. Your PDFs, images, code payloads, and tokens never leave your device.",
  },
  {
    q: "Do I need to create an account or sign up?",
    a: "No account is required. Pinned favorites, recent tools, run history, and saved custom presets are stored locally right inside your browser.",
  },
  {
    q: "What types of tools are available?",
    a: "You get dedicated utilities across PDF editing, image compression and resizing, JSON/Regex/JWT developer tools, calculators, CSS generators, security tools, text utilities, and writing assistants.",
  },
  {
    q: "Does Krynn Tools work on mobile devices?",
    a: "Yes. Every workspace adapts cleanly to phones, tablets, and desktop displays with touch-friendly controls and a compact mobile navigation bar.",
  },
];

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function HomePage() {
  const [, setLocation] = useLocation();
  const {
    favorites,
    recents,
    history,
    isFavorite,
    toggleFavorite,
    removeHistoryEntry,
    clearHistory,
    clearRecents,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>("pinned");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [faqImgErr, setFaqImgErr] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const hasWorkbench = favorites.length > 0 || recents.length > 0 || history.length > 0;
  const activeWorkbenchTab: WorkbenchTab =
    workbenchTab === "pinned" && favorites.length === 0
      ? recents.length > 0
        ? "recent"
        : "history"
      : workbenchTab === "recent" && recents.length === 0
      ? favorites.length > 0
        ? "pinned"
        : "history"
      : workbenchTab === "history" && history.length === 0
      ? favorites.length > 0
        ? "pinned"
        : "recent"
      : workbenchTab;

  const searchResults = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? searchTools(trimmed).slice(0, 7) : [];
  }, [query]);

  const toolCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tools.forEach((t) => {
      counts[t.categorySlug] = (counts[t.categorySlug] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    if (selectedCategory === "all") return getPopularTools(8);
    return tools.filter((t) => t.categorySlug === selectedCategory).slice(0, 8);
  }, [selectedCategory]);

  // Showcase Trio matching the reference's fanned 3-card hero feature
  const featuredTrio = useMemo(() => {
    const imgTool = tools.find((t) => t.slug === "compress-image");
    const centerTool = tools.find((t) => t.slug === "json-formatter") ?? tools.find((t) => t.slug === "compress-pdf");
    const rightTool = tools.find((t) => t.slug === "remove-background") ?? tools.find((t) => t.slug === "regex-tester");
    return [imgTool, centerTool, rightTool].filter(Boolean) as typeof tools;
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchResults[activeIndex]) {
      const target = searchResults[activeIndex];
      setLocation(`/${target.categorySlug}/${target.slug}`);
      setQuery("");
    } else if (query.trim()) {
      setLocation(`/search?q=${encodeURIComponent(query.trim())}`);
    } else {
      setLocation("/search");
    }
  };

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === "Escape") {
      setQuery("");
    }
  };

  return (
    <div className="bg-[var(--color-background)] text-[var(--color-foreground)] overflow-x-clip">
      {/* ── 1. HERO STAGE ───────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[var(--color-background)]">
        {/* Ambient crimson planetary glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] h-[520px] w-[520px] sm:h-[680px] sm:w-[680px] rounded-full opacity-60 dark:opacity-100 blur-[90px]"
          style={{
            background:
              "radial-gradient(circle, rgba(244,31,35,0.42) 0%, rgba(160,8,14,0.22) 45%, transparent 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[-15%] h-[340px] w-[600px] blur-[110px] opacity-30 dark:opacity-65"
          style={{
            background:
              "radial-gradient(circle, rgba(244,31,35,0.26) 0%, transparent 70%)",
          }}
        />

        {/* Right hero visual blended into obsidian background */}
        {!heroImgErr && (
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute right-0 top-0 bottom-0 w-[56%] overflow-hidden"
          >
            <img
              src="/images/hero_dark.webp"
              alt=""
              className="h-full w-full object-cover object-center opacity-25 dark:opacity-85"
              onError={() => setHeroImgErr(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-background)] via-[var(--color-background)]/55 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-background)] via-transparent to-[var(--color-background)]/40" />
          </div>
        )}

        <div className="container-app relative z-10 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
          <JsonLd
            id="home-faq"
            data={generateFaqSchema(FAQ_ITEMS.map((item) => ({ question: item.q, answer: item.a })))}
          />
          <JsonLd
            id="home-categories"
            data={generateItemListSchema(
              "Krynn Tools Categories",
              SITE_URL,
              categories.map((c) => ({
                name: c.name,
                url: `/${c.slug}`,
                description: c.description,
              }))
            )}
          />
          <div className="max-w-2xl">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide text-[var(--color-primary)] bg-[var(--color-primary)]/12 border border-[var(--color-primary)]/35 mb-6">
              All-in-One Platform
            </span>

            <h1
              className="font-extrabold tracking-[-0.04em] leading-[1.03] text-[var(--color-foreground)] mb-5"
              style={{ fontSize: "clamp(2.5rem, 6vw, 4.75rem)" }}
            >
              All-in-One
              <br />
              <span
                className="text-[var(--color-primary)]"
                style={{ textShadow: "0 0 36px rgba(244, 31, 35, 0.35)" }}
              >
                Online
              </span>{" "}
              Tools.
              <span className="block mt-1 text-[var(--color-muted-foreground)] font-bold" style={{ fontSize: "clamp(1.65rem, 3.6vw, 2.75rem)" }}>
                Fast. Private. Free.
              </span>
            </h1>

            <p className="text-[15px] sm:text-lg text-[var(--color-muted-foreground)] leading-relaxed max-w-lg mb-8">
              Powerful utilities for your everyday needs — no login, no limits, 100% browser-native.
            </p>

            {/* Rounded Hero Search Bar with Glowing Crimson Arrow Button */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-xl mb-7 z-20">
              <div className="relative flex items-center rounded-full border border-[var(--color-border)] dark:border-white/15 bg-[var(--color-surface)]/95 dark:bg-[#0D0D12]/90 backdrop-blur-md p-1.5 shadow-[var(--shadow-md)] focus-within:border-[var(--color-primary)] focus-within:shadow-[0_0_28px_rgba(244,31,35,0.2)] transition-all">
                <MagnifyingGlass
                  size={18}
                  weight="bold"
                  className="ml-3.5 text-[var(--color-muted-foreground)] shrink-0"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleSearchKey}
                  placeholder={`Search ${tools.length} tools…`}
                  aria-label="Search tools"
                  className="flex-1 bg-transparent border-0 px-3 text-[15px] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-0"
                  style={{ border: "none", boxShadow: "none", minHeight: "42px", background: "transparent" }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="p-2 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search tools"
                  className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF3035] to-[#C80B07] text-white shadow-[0_0_22px_rgba(244,31,35,0.55)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <ArrowRight size={17} weight="bold" />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xl)] overflow-hidden p-1.5 z-30">
                  {searchResults.map((tool, idx) => (
                    <Link
                      key={`${tool.categorySlug}-${tool.slug}`}
                      href={`/${tool.categorySlug}/${tool.slug}`}
                      onClick={() => setQuery("")}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl transition-colors ${
                        idx === activeIndex ? "bg-[var(--color-muted)]" : "hover:bg-[var(--color-muted)]"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <KrynnIcon name={tool.icon} size={16} color="var(--color-primary)" />
                        <span className="text-sm font-semibold text-[var(--color-foreground)] truncate">
                          {tool.name}
                        </span>
                      </span>
                      <span className="text-xs text-[var(--color-muted-foreground)] whitespace-nowrap shrink-0">
                        {tool.category}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </form>

            {/* Inline Feature Trust Row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-[13px] font-semibold text-[var(--color-foreground)]/90">
              <span className="inline-flex items-center gap-2">
                <Lightning size={15} weight="fill" className="text-[var(--color-primary)]" />
                100% Free
              </span>
              <span className="inline-flex items-center gap-2">
                <LockKey size={15} weight="fill" className="text-[var(--color-primary)]" />
                No Signup
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={15} weight="fill" className="text-[var(--color-primary)]" />
                Privacy First
              </span>
              <span className="inline-flex items-center gap-2">
                <RocketLaunch size={15} weight="fill" className="text-[var(--color-primary)]" />
                Super Fast
              </span>
            </div>
          </div>
        </div>

        {/* Swooping Luminous Crimson Light Wave Divider */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          className="block w-full h-12 sm:h-16 lg:h-20"
        >
          <defs>
            <linearGradient id="krynnWaveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F41F23" stopOpacity="0" />
              <stop offset="30%" stopColor="#F41F23" stopOpacity="0.6" />
              <stop offset="65%" stopColor="#FF3B40" stopOpacity="1" />
              <stop offset="100%" stopColor="#F41F23" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <path
            d="M0,74 C280,10 620,88 980,36 C1180,8 1340,22 1440,8"
            fill="none"
            stroke="url(#krynnWaveStroke)"
            strokeWidth="2.5"
          />
          <path
            d="M0,74 C280,10 620,88 980,36 C1180,8 1340,22 1440,8 L1440,90 L0,90 Z"
            fill="url(#krynnWaveGlow)"
            opacity="0.16"
          />
          <defs>
            <linearGradient id="krynnWaveGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F41F23" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      </section>

      {/* ── 2. PERSONAL WORKBENCH (Pinned / Recent / History) ───── */}
      {hasWorkbench && (
        <section className="container-app pt-4 pb-10">
          <div className="rounded-2xl border border-[var(--color-border)] dark:border-white/10 bg-[var(--color-surface)]/80 dark:bg-[#0B0B10]/90 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <span className="krynn-kicker mb-1.5">Your Workbench</span>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--color-foreground)]">
                  Pick up where you left off
                </h2>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] self-start sm:self-auto">
                {favorites.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWorkbenchTab("pinned")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                      activeWorkbenchTab === "pinned"
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    <PushPin size={12} weight={activeWorkbenchTab === "pinned" ? "fill" : "regular"} />
                    Pinned ({favorites.length})
                  </button>
                )}
                {recents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWorkbenchTab("recent")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                      activeWorkbenchTab === "recent"
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    <ClockCounterClockwise size={12} />
                    Recent ({recents.length})
                  </button>
                )}
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWorkbenchTab("history")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                      activeWorkbenchTab === "history"
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                    }`}
                  >
                    <ListChecks size={12} />
                    History ({history.length})
                  </button>
                )}
              </div>
            </div>

            {activeWorkbenchTab === "pinned" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {favorites.map((item) => (
                  <div
                    key={`${item.categorySlug}-${item.slug}`}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-primary)]/50 transition-colors"
                  >
                    <Link href={`/${item.categorySlug}/${item.slug}`} className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/12 text-[var(--color-primary)]">
                        <KrynnIcon name={item.icon} size={17} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{item.name}</div>
                        <div className="text-xs text-[var(--color-muted-foreground)] truncate">{item.category}</div>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.categorySlug, item.slug)}
                      aria-label={`Unpin ${item.name}`}
                      className="p-1.5 rounded-md text-[var(--color-primary)] hover:bg-[var(--color-muted)] cursor-pointer"
                    >
                      <PushPin size={14} weight="fill" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeWorkbenchTab === "recent" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {recents.slice(0, 6).map((item) => {
                    const pinned = isFavorite(item.categorySlug, item.slug);
                    return (
                      <div
                        key={`${item.categorySlug}-${item.slug}`}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-primary)]/50 transition-colors"
                      >
                        <Link href={`/${item.categorySlug}/${item.slug}`} className="flex items-center gap-3 min-w-0 flex-1">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-muted)] text-[var(--color-foreground)]">
                            <KrynnIcon name={item.icon} size={17} />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{item.name}</div>
                            <div className="text-xs text-[var(--color-muted-foreground)] tabular-nums truncate">
                              {formatRelativeTime(item.timestamp)} · {item.category.replace(/ Tools$/, "")}
                            </div>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.categorySlug, item.slug)}
                          aria-label={pinned ? `Unpin ${item.name}` : `Pin ${item.name}`}
                          className={`p-1.5 rounded-md cursor-pointer ${
                            pinned ? "text-[var(--color-primary)]" : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                          }`}
                        >
                          <PushPin size={14} weight={pinned ? "fill" : "regular"} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={clearRecents}
                    className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    Clear recent tools
                  </button>
                </div>
              </div>
            )}

            {activeWorkbenchTab === "history" && (
              <div className="space-y-3">
                <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] overflow-hidden">
                  {history.slice(0, 6).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[var(--color-muted)]/40 transition-colors"
                    >
                      <Link href={`/${entry.categorySlug}/${entry.slug}`} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0 flex-1">
                        <span className="text-sm font-semibold whitespace-nowrap">{entry.toolName}</span>
                        <span className="text-xs font-mono text-[var(--color-muted-foreground)] truncate">
                          {entry.summary}
                        </span>
                      </Link>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] text-[var(--color-muted-foreground)] tabular-nums hidden sm:inline">
                          {formatRelativeTime(entry.timestamp)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeHistoryEntry(entry.id)}
                          aria-label="Delete history entry"
                          className="p-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] cursor-pointer"
                        >
                          <Trash size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    Clear history
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── 3. EXPLORE CATEGORIES ───────────────────────────────── */}
      <section id="categories" className="container-app py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="krynn-kicker mb-3">Explore Categories</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
              Browse{" "}
              <span className="text-[var(--color-primary)] tabular-nums">{tools.length}+</span>{" "}
              Tools by Category
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--color-muted-foreground)] mt-2">
              Find the perfect tool for your workflow, all in one place.
            </p>
          </div>
          <Link href="/search" className="btn-secondary self-start sm:self-auto shrink-0">
            View All Categories
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const palette = CATEGORY_COLORS[cat.slug] ?? {
              fg: cat.color,
              bg: `${cat.color}20`,
              glow: `${cat.color}40`,
            };
            return (
              <Link
                key={cat.slug}
                href={`/${cat.slug}`}
                className="group krynn-glass-card p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                    style={{
                      background: palette.bg,
                      color: palette.fg,
                      boxShadow: `0 0 22px ${palette.glow}`,
                      border: `1px solid ${palette.fg}38`,
                    }}
                  >
                    <KrynnIcon name={cat.icon} size={23} weight="fill" />
                  </span>
                  <span className="font-mono text-[11px] text-[var(--color-muted-foreground)] tabular-nums">
                    {toolCounts[cat.slug] || 0}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[var(--color-foreground)] mb-1">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <ArrowRight
                    size={16}
                    weight="bold"
                    className="shrink-0 text-[var(--color-muted-foreground)] group-hover:text-[var(--color-primary)] group-hover:translate-x-1 transition-all"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── 4. FEATURED TOOLS (3-Card Tilted Neon Showcase) ─────── */}
      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 h-[420px] w-[520px] krynn-dot-field opacity-40 dark:opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 h-[340px] w-[340px] rounded-full blur-[110px] opacity-25 dark:opacity-45"
          style={{ background: "rgba(244, 31, 35, 0.55)" }}
        />

        <div className="container-app relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="krynn-kicker">Featured Tools</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.06] text-[var(--color-foreground)]">
              Most Used Tools
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-muted-foreground)] leading-relaxed max-w-md">
              Built for speed and local privacy — launch our most popular utilities directly in your browser.
            </p>
            <div className="pt-2">
              <Link href="/search" className="btn-primary">
                Explore All Tools
                <ArrowRight size={15} weight="bold" />
              </Link>
            </div>
          </div>

          {/* Fanned 3-Card Showcase matching reference */}
          <div className="lg:col-span-7 relative flex items-center justify-center min-h-[340px] sm:min-h-[380px]">
            {/* Orbiting crimson elliptical rings */}
            <svg
              aria-hidden="true"
              viewBox="0 0 640 320"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
            >
              <ellipse
                cx="320"
                cy="185"
                rx="280"
                ry="82"
                fill="none"
                stroke="#F41F23"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                transform="rotate(-8 320 185)"
              />
              <ellipse
                cx="320"
                cy="195"
                rx="235"
                ry="56"
                fill="none"
                stroke="#FF4D4F"
                strokeOpacity="0.28"
                strokeWidth="1"
                transform="rotate(5 320 195)"
              />
            </svg>

            <div className="relative flex items-center justify-center w-full max-w-[600px]">
              {featuredTrio.map((tool, idx) => {
                const isCenter = idx === 1;
                const posClasses =
                  idx === 0
                    ? "-rotate-6 -translate-x-2 sm:-translate-x-6 translate-y-4 z-10 w-[160px] sm:w-[195px]"
                    : idx === 1
                    ? "z-20 w-[205px] sm:w-[245px] -translate-y-2 border-[var(--color-primary)] shadow-[0_0_48px_rgba(244,31,35,0.42)]"
                    : "rotate-6 translate-x-2 sm:translate-x-6 translate-y-4 z-10 w-[160px] sm:w-[195px]";

                return (
                  <Link
                    key={tool.slug}
                    href={`/${tool.categorySlug}/${tool.slug}`}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-all duration-300 hover:-translate-y-3 hover:z-30 ${
                      isCenter
                        ? "h-[275px] sm:h-[315px] bg-gradient-to-b from-[#2A0508] via-[#120608] to-[#0B0506] text-white"
                        : "h-[225px] sm:h-[255px] bg-[var(--color-surface)] dark:bg-[#0D0D13]/95 border-[var(--color-border)] dark:border-white/15 hover:border-[var(--color-primary)]"
                    } ${posClasses}`}
                  >
                    <div>
                      <div
                        className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl ${
                          isCenter
                            ? "bg-white/10 text-white border border-white/20"
                            : "bg-[var(--color-muted)] text-[var(--color-primary)] border border-[var(--color-border)]"
                        }`}
                      >
                        <KrynnIcon name={tool.icon} size={isCenter ? 26 : 22} weight="fill" />
                      </div>
                      <h3
                        className={`font-extrabold tracking-tight leading-tight ${
                          isCenter
                            ? "text-xl sm:text-2xl text-white"
                            : "text-base sm:text-lg text-[var(--color-foreground)]"
                        }`}
                      >
                        {tool.name}
                      </h3>
                      <p
                        className={`mt-2 text-xs leading-relaxed line-clamp-2 ${
                          isCenter ? "text-zinc-300" : "text-[var(--color-muted-foreground)]"
                        }`}
                      >
                        {tool.description}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${
                          isCenter
                            ? "bg-[var(--color-primary)] text-white shadow-[0_0_20px_rgba(244,31,35,0.65)]"
                            : "bg-[var(--color-muted)] text-[var(--color-foreground)] group-hover:bg-[var(--color-primary)] group-hover:text-white"
                        }`}
                      >
                        <ArrowRight size={15} weight="bold" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compact Filterable Quick Launch Grid */}
        <div className="container-app relative z-10 mt-16 pt-12 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 custom-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[var(--color-primary)] text-white shadow-[0_0_16px_rgba(244,31,35,0.4)]"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] bg-[var(--color-muted)]"
              }`}
            >
              Popular
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[var(--color-primary)] text-white shadow-[0_0_16px_rgba(244,31,35,0.4)]"
                    : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] bg-[var(--color-muted)]"
                }`}
              >
                {cat.name.replace(/ Tools$/, "")}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredTools.map((tool) => {
              const pinned = isFavorite(tool.categorySlug, tool.slug);
              return (
                <div
                  key={`${tool.categorySlug}-${tool.slug}`}
                  className="group krynn-glass-card p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/${tool.categorySlug}/${tool.slug}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)]/12 text-[var(--color-primary)]"
                    >
                      <KrynnIcon name={tool.icon} size={17} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(tool.categorySlug, tool.slug)}
                      aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                      className={`p-1.5 rounded-md cursor-pointer transition-opacity ${
                        pinned
                          ? "text-[var(--color-primary)] opacity-100"
                          : "text-[var(--color-muted-foreground)] opacity-0 group-hover:opacity-100 hover:text-[var(--color-foreground)]"
                      }`}
                    >
                      <PushPin size={14} weight={pinned ? "fill" : "regular"} />
                    </button>
                  </div>
                  <Link href={`/${tool.categorySlug}/${tool.slug}`} className="block">
                    <h3 className="text-sm font-bold text-[var(--color-foreground)] mb-1 truncate">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-[var(--color-muted-foreground)] line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. WHY KRYNN TOOLS (2×2 Feature Matrix) ─────────────── */}
      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 bottom-0 h-[360px] w-[420px] rounded-full blur-[120px] opacity-20 dark:opacity-35"
          style={{ background: "rgba(244, 31, 35, 0.5)" }}
        />
        <div className="container-app relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="krynn-kicker">Why Krynn Tools?</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-[var(--color-foreground)]">
              Built for Speed &amp; Privacy
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-muted-foreground)] leading-relaxed max-w-md">
              Your data stays yours. Our tools run directly in your browser for maximum speed, zero uploads, and complete control.
            </p>
            <div className="pt-2">
              <Link href="/about" className="btn-primary">
                Learn More
                <ArrowRight size={15} weight="bold" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lightning,
                title: "100% Free",
                desc: "No hidden fees, trials, or daily task walls.",
              },
              {
                icon: LockKey,
                title: "No Signup",
                desc: "Open any utility and get output immediately.",
              },
              {
                icon: ShieldCheck,
                title: "Privacy First",
                desc: "Your files stay on your device, never uploaded.",
              },
              {
                icon: RocketLaunch,
                title: "Blazing Fast",
                desc: "Instant execution powered by local Web APIs.",
              },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className="krynn-glass-card p-6 flex items-center gap-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/14 border border-[var(--color-primary)]/35 text-[var(--color-primary)] shadow-[0_0_24px_rgba(244,31,35,0.28)]">
                    <IconComp size={24} weight="fill" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[var(--color-foreground)]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Thin glowing red horizontal arc */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="block w-full h-8 sm:h-12 mt-14 opacity-75"
        >
          <path
            d="M0,45 Q360,4 720,30 T1440,18"
            fill="none"
            stroke="#F41F23"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
        </svg>
      </section>

      {/* ── 6. FAQ + GLOWING EMBLEM SHOWCASE ────────────────────── */}
      <section className="container-app py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="krynn-kicker mb-3">FAQ</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
                Frequently Asked Questions
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--color-muted-foreground)] mt-2">
                Everything you need to know about Krynn Tools.
              </p>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-xl border transition-colors ${
                      open
                        ? "border-[var(--color-primary)]/50 bg-[var(--color-surface)] dark:bg-[#111117]"
                        : "border-[var(--color-border)] dark:border-white/10 bg-[var(--color-surface)] dark:bg-[#0C0C11]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[var(--color-foreground)]">
                        {item.q}
                      </span>
                      <span className="text-[var(--color-primary)] shrink-0">
                        {open ? <Minus size={16} weight="bold" /> : <Plus size={16} weight="bold" />}
                      </span>
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right glowing visual matching reference's floating emblem */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-8 rounded-full blur-[65px] opacity-55"
                style={{ background: "rgba(244, 31, 35, 0.45)" }}
              />
              {!faqImgErr ? (
                <div className="relative w-full h-full rounded-3xl overflow-hidden border border-[var(--color-primary)]/35 shadow-[0_0_50px_rgba(244,31,35,0.28)] animate-float-slow">
                  <img
                    src="/images/pedestal_dark.png"
                    alt="Krynn Tools glowing crimson emblem"
                    className="w-full h-[116%] object-cover object-top"
                    onError={() => setFaqImgErr(true)}
                  />
                  {/* Fade out bottom pedestal caption seamlessly */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050507] via-[#050507]/85 to-transparent" />
                </div>
              ) : (
                <div className="relative w-64 h-64 rounded-3xl border border-[var(--color-primary)]/50 bg-[#0D0608] flex items-center justify-center shadow-[0_0_50px_rgba(244,31,35,0.35)]">
                  <img src="/favicon-96x96.png" alt="Krynn Tools" className="w-24 h-24 object-contain" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. CRIMSON CLOSING CTA BANNER ───────────────────────── */}
      <section className="container-app pb-16 sm:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#8E060C] via-[#E8100A] to-[#FF2F35] px-6 py-10 sm:px-12 sm:py-12 shadow-[0_20px_60px_rgba(232,16,10,0.28)]">
          {/* Dark subtle mountain silhouettes */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-25"
          >
            <path
              d="M0,120 L0,85 L140,50 L280,90 L460,40 L630,85 L820,30 L1020,80 L1200,45 L1200,120 Z"
              fill="#000000"
            />
          </svg>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 border border-white/25 text-white backdrop-blur-sm">
                <RocketLaunch size={34} weight="fill" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Ready to Get Started?
                </h2>
                <p className="text-sm sm:text-[15px] text-white/85 mt-1.5 max-w-lg">
                  Explore {tools.length}+ private browser tools with zero signup, zero limits, and instant results.
                </p>
              </div>
            </div>

            <Link href="/search" className="btn-inverse self-start md:self-auto shrink-0">
              Explore All {tools.length}+ Tools
              <ArrowRight size={16} weight="bold" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
