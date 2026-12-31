import { Link, useLocation } from "wouter";
import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useTheme } from "@/lib/theme-provider";
import { useWorkspace } from "@/lib/workspace-store";
import { categories, searchTools, tools, getPopularTools } from "@/lib/tools";
import KrynnIcon from "../common/KrynnIcon";
import KrynnLogo from "../common/KrynnLogo";
import { PWAInstallButton } from "../common/PWAInstallButton";
import {
  MagnifyingGlass,
  Sun,
  Moon,
  X,
  ArrowRight,
  CaretDown,
  CaretRight,
  PushPin,
  ClockCounterClockwise,
} from "@phosphor-icons/react";

export default function Header() {
  const [pathname, setLocation] = useLocation();
  const { dark, toggle } = useTheme();
  const { favorites, recents } = useWorkspace();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"tools" | "categories" | null>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const popularTools = useMemo(() => getPopularTools(8), []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query.trim()).slice(0, 8);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const openPalette = useCallback(() => {
    setOpenMenu(null);
    setPaletteOpen(true);
    setTimeout(() => inputRef.current?.focus(), 40);
  }, []);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    setQuery("");
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
      } else if (e.key === "Escape") {
        closePalette();
        setCatOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPalette, closePalette]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = paletteOpen || catOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [paletteOpen, catOpen]);

  useEffect(() => {
    setCatOpen(false);
    setPaletteOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  const isActive = useCallback(
    (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  const handlePaletteKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) {
        setLocation(`/${target.categorySlug}/${target.slug}`);
        closePalette();
      }
    }
  };

  const toolCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tools.forEach((t) => {
      counts[t.categorySlug] = (counts[t.categorySlug] || 0) + 1;
    });
    return counts;
  }, []);

  return (
    <>
      <header className="header-glass sticky top-0 z-50">
        <div className="container-app flex h-16 sm:h-[72px] items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center whitespace-nowrap shrink-0">
            <KrynnLogo height={28} />
          </Link>

          {/* Center Navigation */}
          <div ref={navRef} className="hidden md:flex items-center gap-2 lg:gap-5 relative">
            {/* Tools Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === "tools" ? null : "tools")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  openMenu === "tools"
                    ? "border border-[var(--color-primary)]/60 bg-[var(--color-primary)]/10 text-[var(--color-foreground)]"
                    : "text-[var(--color-foreground)] hover:text-[var(--color-primary)]"
                }`}
              >
                Tools
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`transition-transform duration-150 ${openMenu === "tools" ? "rotate-180" : ""}`}
                />
              </button>

              {openMenu === "tools" && (
                <div className="absolute left-0 top-[calc(100%+12px)] w-[420px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-xl)] z-50 animate-fade-up">
                  <button
                    type="button"
                    onClick={openPalette}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 mb-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] text-xs text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MagnifyingGlass size={14} />
                      Quick search all {tools.length} tools…
                    </span>
                    <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[var(--color-border)]">
                      ⌘K
                    </kbd>
                  </button>
                  <div className="grid grid-cols-2 gap-1">
                    {popularTools.map((t) => (
                      <Link
                        key={`${t.categorySlug}-${t.slug}`}
                        href={`/${t.categorySlug}/${t.slug}`}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-colors"
                      >
                        <KrynnIcon name={t.icon} size={15} color="var(--color-primary)" />
                        <span className="truncate">{t.name}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-[var(--color-border)] flex justify-end">
                    <Link
                      href="/search"
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline px-2 py-1"
                    >
                      View all {tools.length} tools
                      <ArrowRight size={12} weight="bold" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu(openMenu === "categories" ? null : "categories")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  openMenu === "categories"
                    ? "text-[var(--color-primary)]"
                    : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
                }`}
              >
                Categories
                <CaretDown
                  size={12}
                  weight="bold"
                  className={`transition-transform duration-150 ${openMenu === "categories" ? "rotate-180" : ""}`}
                />
              </button>

              {openMenu === "categories" && (
                <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+12px)] w-[460px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-xl)] z-50 animate-fade-up">
                  <div className="grid grid-cols-2 gap-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/${cat.slug}`}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg hover:bg-[var(--color-muted)] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                            style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                          >
                            <KrynnIcon name={cat.icon} size={14} weight="bold" />
                          </span>
                          <span className="text-xs font-semibold text-[var(--color-foreground)] truncate">
                            {cat.name}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[var(--color-muted-foreground)] tabular-nums">
                          {toolCounts[cat.slug] || 0}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/blog"
              className={`px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive("/blog")
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              Blog
            </Link>
            <Link
              href="/about"
              className={`px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive("/about")
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={`px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive("/contact")
                  ? "text-[var(--color-primary)]"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              Contact
            </Link>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openPalette}
              aria-label="Search tools"
              title="Search (⌘K)"
              className="inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors shrink-0 cursor-pointer"
            >
              <MagnifyingGlass size={15} weight="bold" />
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={toggle}
              aria-label={mounted && dark ? "Switch to light mode" : "Switch to dark mode"}
              title={mounted && dark ? "Light mode" : "Dark mode"}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors shrink-0 cursor-pointer"
            >
              {mounted && dark ? (
                <Sun size={15} weight="fill" />
              ) : (
                <Moon size={15} weight="fill" />
              )}
            </button>

            <Link
              href="/search"
              className="hidden sm:inline-flex items-center gap-2 h-9 px-4 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF2E33] to-[#D90D12] border border-red-400/40 shadow-[0_0_20px_rgba(244,31,35,0.38)] hover:brightness-110 transition-all whitespace-nowrap shrink-0"
            >
              Explore Tools
              <ArrowRight size={13} weight="bold" />
            </Link>
          </div>
        </div>
      </header>

      {/* Command Palette Search Modal */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-[250] flex items-start justify-center pt-[12vh] px-4 bg-black/65 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePalette();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search tools"
            className="w-full max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xl)] overflow-hidden animate-fade-up"
          >
            <div className="flex items-center gap-3 px-4 h-14 border-b border-[var(--color-border)]">
              <MagnifyingGlass size={18} className="text-[var(--color-primary)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handlePaletteKey}
                placeholder={`Search ${tools.length} browser tools…`}
                className="w-full bg-transparent border-0 p-0 text-[15px] text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-0"
                style={{ border: "none", boxShadow: "none", padding: 0, minHeight: "auto", background: "transparent" }}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] p-1 cursor-pointer"
                >
                  <X size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closePalette}
                  className="font-mono text-[11px] text-[var(--color-muted-foreground)] border border-[var(--color-border)] rounded px-1.5 py-0.5 cursor-pointer"
                >
                  Esc
                </button>
              )}
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
              {query.trim() ? (
                results.length > 0 ? (
                  results.map((tool, idx) => (
                    <Link
                      key={`${tool.categorySlug}-${tool.slug}`}
                      href={`/${tool.categorySlug}/${tool.slug}`}
                      onClick={closePalette}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                        idx === activeIndex
                          ? "bg-[var(--color-muted)] text-[var(--color-foreground)]"
                          : "text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-primary)]">
                        <KrynnIcon name={tool.icon} size={16} weight="regular" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold truncate">{tool.name}</div>
                        <div className="text-xs text-[var(--color-muted-foreground)] truncate">
                          {tool.category}
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className={
                          idx === activeIndex
                            ? "text-[var(--color-primary)] shrink-0"
                            : "text-[var(--color-muted-foreground)] shrink-0"
                        }
                      />
                    </Link>
                  ))
                ) : (
                  <div className="py-10 text-center text-sm text-[var(--color-muted-foreground)]">
                    No tools matched &ldquo;{query}&rdquo;.
                  </div>
                )
              ) : (
                <div className="p-2 space-y-4">
                  {favorites.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 pb-1.5 text-xs font-medium text-[var(--color-muted-foreground)]">
                        <PushPin size={12} weight="fill" className="text-[var(--color-primary)]" />
                        Pinned
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {favorites.slice(0, 6).map((item) => (
                          <Link
                            key={`fav-${item.categorySlug}-${item.slug}`}
                            href={`/${item.categorySlug}/${item.slug}`}
                            onClick={closePalette}
                            className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-[var(--color-muted)] transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <KrynnIcon name={item.icon} size={15} weight="regular" color="var(--color-primary)" />
                              <span className="truncate font-medium text-[var(--color-foreground)]">
                                {item.name}
                              </span>
                            </span>
                            <ArrowRight size={13} className="text-[var(--color-muted-foreground)] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {recents.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 px-2 pb-1.5 text-xs font-medium text-[var(--color-muted-foreground)]">
                        <ClockCounterClockwise size={12} weight="bold" />
                        Recent
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {recents.slice(0, 4).map((item) => (
                          <Link
                            key={`rec-${item.categorySlug}-${item.slug}`}
                            href={`/${item.categorySlug}/${item.slug}`}
                            onClick={closePalette}
                            className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-[var(--color-muted)] transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <KrynnIcon name={item.icon} size={15} weight="regular" color="var(--color-muted-foreground)" />
                              <span className="truncate text-[var(--color-foreground)]">
                                {item.name}
                              </span>
                            </span>
                            <span className="text-[11px] text-[var(--color-muted-foreground)] truncate shrink-0">
                              {item.category.replace(/ Tools$/, "")}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="px-2 pb-2 text-xs font-medium text-[var(--color-muted-foreground)]">
                      Browse categories
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/${cat.slug}`}
                          onClick={closePalette}
                          className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm hover:bg-[var(--color-muted)] transition-colors"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                              style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                            >
                              <KrynnIcon name={cat.icon} size={13} weight="bold" />
                            </span>
                            <span className="truncate font-medium text-[var(--color-foreground)]">
                              {cat.name}
                            </span>
                          </span>
                          <span className="font-mono text-xs text-[var(--color-muted-foreground)] tabular-nums shrink-0">
                            {toolCounts[cat.slug] || 0}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--color-border)] bg-[var(--color-muted)]/40 text-[11px] text-[var(--color-muted-foreground)]">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>Esc Close</span>
              </div>
              <Link
                href="/settings"
                onClick={closePalette}
                className="hover:text-[var(--color-foreground)] transition-colors"
              >
                Manage workbench
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Categories Drawer */}
      {catOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-end bg-black/65 backdrop-blur-sm md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCatOpen(false);
          }}
        >
          <div className="w-full max-h-[78vh] rounded-t-2xl border-t border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
              <div>
                <h2 className="text-base font-bold text-[var(--color-foreground)]">Categories</h2>
                <p className="text-xs text-[var(--color-muted-foreground)] tabular-nums">
                  {categories.length} categories · {tools.length} tools
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatOpen(false)}
                aria-label="Close categories"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-muted-foreground)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto p-3 pb-8">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/${cat.slug}`}
                  onClick={() => setCatOpen(false)}
                  className="flex items-center justify-between gap-3 px-3 py-3 rounded-xl hover:bg-[var(--color-muted)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${cat.color}22`, color: cat.color }}
                    >
                      <KrynnIcon name={cat.icon} size={18} weight="bold" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--color-foreground)] truncate">
                        {cat.name}
                      </div>
                      <div className="text-xs text-[var(--color-muted-foreground)] truncate">
                        {toolCounts[cat.slug] || 0} tools
                      </div>
                    </div>
                  </div>
                  <CaretRight size={14} className="text-[var(--color-muted-foreground)] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile"
        className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around border-t border-[var(--color-border)] bg-[var(--glass-bg)] backdrop-blur-md"
        style={{
          height: "calc(3.5rem + env(safe-area-inset-bottom, 0px))",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 w-1/4 h-full text-[11px] font-medium whitespace-nowrap ${
            isActive("/")
              ? "text-[var(--color-primary)]"
              : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <KrynnIcon name="House" size={18} weight={isActive("/") ? "fill" : "regular"} />
          Home
        </Link>
        <button
          type="button"
          onClick={() => setCatOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 w-1/4 h-full text-[11px] font-medium whitespace-nowrap cursor-pointer ${
            catOpen
              ? "text-[var(--color-primary)]"
              : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <KrynnIcon name="GridFour" size={18} weight={catOpen ? "fill" : "regular"} />
          Categories
        </button>
        <button
          type="button"
          onClick={openPalette}
          className="flex flex-col items-center justify-center gap-0.5 w-1/4 h-full text-[11px] font-medium text-[var(--color-muted-foreground)] whitespace-nowrap cursor-pointer"
        >
          <MagnifyingGlass size={18} weight="regular" />
          Search
        </button>
        <Link
          href="/blog"
          className={`flex flex-col items-center justify-center gap-0.5 w-1/4 h-full text-[11px] font-medium whitespace-nowrap ${
            isActive("/blog")
              ? "text-[var(--color-primary)]"
              : "text-[var(--color-muted-foreground)]"
          }`}
        >
          <KrynnIcon name="Article" size={18} weight={isActive("/blog") ? "fill" : "regular"} />
          Blog
        </Link>
      </nav>
    </>
  );
}
