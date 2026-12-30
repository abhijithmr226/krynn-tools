import { useState, useCallback, useEffect, useMemo } from "react";
import { Link, useLocation } from "wouter";
import Breadcrumbs from "../layout/Breadcrumbs";
import { categories, tools } from "@/lib/tools";
import { useWorkspace } from "@/lib/workspace-store";
import KrynnIcon from "../common/KrynnIcon";
import JsonLd from "../common/JsonLd";
import { generateFaqSchema, generateToolSchema } from "@/lib/seo";
import {
  ArrowRight,
  CaretDown,
  UploadSimple,
  PushPin,
  CornersOut,
  CornersIn,
  Keyboard,
  X,
} from "@phosphor-icons/react";

interface FileDropZoneProps {
  accept?: string;
  onFile: (file: File) => void;
  label?: string;
}

export function FileDropZone({
  accept = ".pdf,.jpg,.jpeg,.png,.webp",
  onFile,
  label,
}: FileDropZoneProps) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files?.[0]) onFile(e.dataTransfer.files[0]);
    },
    [onFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) onFile(e.target.files[0]);
    },
    [onFile]
  );

  return (
    <form
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`drop-zone ${dragActive ? "active" : ""}`}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
        id="file-upload"
      />
      <label htmlFor="file-upload" className="cursor-pointer block">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]">
            <UploadSimple size={22} weight="regular" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-[var(--color-foreground)]">
              {label || "Drop your file here"}
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
              or click to browse from your device
            </p>
          </div>
          <p className="font-mono text-[11px] text-[var(--color-muted-foreground)]">
            {accept.replace(/\./g, "").toUpperCase().split(",").join(" · ")}
          </p>
        </div>
      </label>
    </form>
  );
}

export function TrustStrip() {
  const items = [
    "Files processed locally",
    "Instant browser execution",
    "Free with no signup",
    "Works on mobile",
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[var(--color-muted-foreground)]">
      {items.map((item, idx) => (
        <span key={item} className="inline-flex items-center gap-3">
          {idx > 0 && <span aria-hidden="true">·</span>}
          <span>{item}</span>
        </span>
      ))}
    </div>
  );
}

interface HowToUseProps {
  steps: string[];
}

export function HowToUse({ steps }: HowToUseProps) {
  return (
    <section className="pt-8 border-t border-[var(--color-border)]">
      <h2 className="mb-6 text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
        How to use
      </h2>
      <ol className="space-y-4">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start gap-4">
            <span className="font-mono text-xs font-semibold text-[var(--color-muted-foreground)] tabular-nums pt-0.5 w-6 shrink-0">
              {String(i + 1).padStart(2, "0")}.
            </span>
            <span className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
              {step}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
}

export function FAQ({ items }: FAQProps) {
  return (
    <section className="pt-8 border-t border-[var(--color-border)]">
      <h2 className="mb-5 text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
        Frequently asked questions
      </h2>
      <div className="border-t border-[var(--color-border)]">
        {items.map((item, i) => (
          <details
            key={i}
            className="group border-b border-[var(--color-border)] py-4"
          >
            <summary className="cursor-pointer list-none font-semibold text-sm text-[var(--color-foreground)] flex items-center justify-between gap-4">
              <span>{item.question}</span>
              <CaretDown
                size={15}
                className="shrink-0 text-[var(--color-muted-foreground)] transition-transform duration-150 group-open:rotate-180"
              />
            </summary>
            <p className="mt-2.5 text-sm text-[var(--color-muted-foreground)] leading-relaxed max-w-3xl">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

interface RelatedToolsProps {
  tools: Array<{ name: string; slug: string; categorySlug: string }>;
}

export function RelatedTools({ tools: relatedTools }: RelatedToolsProps) {
  return (
    <section className="pt-8 border-t border-[var(--color-border)]">
      <h2 className="mb-5 text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
        Related tools
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {relatedTools.map((t) => {
          const fullTool = tools.find(
            (x) => x.slug === t.slug && x.categorySlug === t.categorySlug
          );
          const cat = categories.find((c) => c.slug === t.categorySlug);
          const iconName = fullTool?.icon ?? "Lightning";

          return (
            <Link
              key={`${t.categorySlug}-${t.slug}`}
              href={`/${t.categorySlug}/${t.slug}`}
              className="group krynn-glass-card flex items-center gap-3 p-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] group-hover:border-[var(--color-primary)] group-hover:text-[var(--color-primary)] group-hover:shadow-[0_0_16px_rgba(244,31,35,0.28)] transition-all">
                <KrynnIcon name={iconName} size={18} weight="regular" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm text-[var(--color-foreground)] truncate">
                  {t.name}
                </div>
                <div className="text-xs text-[var(--color-muted-foreground)] truncate">
                  {cat?.name ?? "Browser tool"}
                </div>
              </div>
              <ArrowRight
                size={14}
                className="text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)] group-hover:translate-x-0.5 transition-all shrink-0"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export interface CompleteGuideSection {
  heading: string;
  body: string[];
}

interface ToolLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  howToUse: string[];
  faq: FAQItem[];
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema?: object;
  categorySlug?: string;
  toolSlug?: string;
  trustBadges?: Array<{ icon: unknown; label: string }>;
  completeGuide?: CompleteGuideSection[];
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

export function ToolLayout({
  title,
  subtitle,
  children,
  howToUse,
  faq,
  relatedTools,
  schema,
  categorySlug: categorySlugProp,
  toolSlug: toolSlugProp,
  completeGuide,
}: ToolLayoutProps) {
  const [pathname] = useLocation();
  const { isFavorite, toggleFavorite, focusMode, setFocusMode, toggleFocusMode } =
    useWorkspace();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Auto-resolve route slugs so every tool page gets pin/focus/quick-switch support
  const { categorySlug, toolSlug } = useMemo(() => {
    if (categorySlugProp && toolSlugProp) {
      return { categorySlug: categorySlugProp, toolSlug: toolSlugProp };
    }
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      return {
        categorySlug: categorySlugProp ?? parts[0],
        toolSlug: toolSlugProp ?? parts[1],
      };
    }
    return { categorySlug: categorySlugProp, toolSlug: toolSlugProp };
  }, [pathname, categorySlugProp, toolSlugProp]);

  const category = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;
  const categoryName = category?.name ?? categorySlug;
  const currentTool =
    categorySlug && toolSlug
      ? tools.find((t) => t.categorySlug === categorySlug && t.slug === toolSlug)
      : undefined;
  const pinned =
    categorySlug && toolSlug ? isFavorite(categorySlug, toolSlug) : false;

  // Quick-switch sibling tools right inside the workspace header
  const quickSwitchTools = useMemo(() => {
    if (relatedTools.length > 0) return relatedTools.slice(0, 5);
    if (!categorySlug) return [];
    return tools
      .filter((t) => t.categorySlug === categorySlug && t.slug !== toolSlug)
      .slice(0, 5)
      .map((t) => ({ name: t.name, slug: t.slug, categorySlug: t.categorySlug }));
  }, [relatedTools, categorySlug, toolSlug]);

  // Tool workspace keyboard shortcuts: P = pin, F = focus mode, ? = shortcuts, Esc = exit
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        setShortcutsOpen(false);
        if (focusMode) setFocusMode(false);
        return;
      }
      if (isEditableElement(e.target)) return;
      const key = e.key.toLowerCase();
      if (key === "f") {
        e.preventDefault();
        toggleFocusMode();
      } else if (key === "p" && currentTool) {
        e.preventDefault();
        toggleFavorite(currentTool.categorySlug, currentTool.slug);
      } else if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusMode, setFocusMode, toggleFocusMode, toggleFavorite, currentTool]);

  const breadcrumbItems = [
    ...(categoryName ? [{ label: categoryName, href: `/${categorySlug}` }] : []),
    ...(toolSlug ? [{ label: currentTool?.name ?? title }] : []),
  ];

  const shortcutItems = [
    { keys: "⌘K", label: "Open command palette" },
    { keys: "P", label: "Pin or unpin current tool" },
    { keys: "F", label: "Toggle focus mode" },
    { keys: "⌘↵", label: "Run primary action (supported tools)" },
    { keys: "Esc", label: "Exit focus mode or close panel" },
    { keys: "?", label: "Toggle shortcuts help" },
  ];

  if (focusMode) {
    return (
      <div className="min-h-screen bg-[var(--color-background)] flex flex-col">
        <div className="sticky top-0 z-40 h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="mx-auto max-w-5xl h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-medium text-[var(--color-muted-foreground)] hidden sm:inline">
                Focus mode
              </span>
              <span className="text-[var(--color-border)] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-sm font-semibold text-[var(--color-foreground)] truncate">
                {currentTool?.name ?? title}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {currentTool && (
                <button
                  type="button"
                  onClick={() =>
                    toggleFavorite(currentTool.categorySlug, currentTool.slug)
                  }
                  aria-label={pinned ? "Unpin tool" : "Pin tool"}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    pinned
                      ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 shadow-[0_0_14px_rgba(244,31,35,0.22)]"
                      : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)]"
                  }`}
                >
                  <PushPin size={14} weight={pinned ? "fill" : "regular"} />
                  <span className="hidden sm:inline">{pinned ? "Pinned" : "Pin"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFocusMode(false)}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] text-xs font-semibold text-[var(--color-foreground)] hover:border-[var(--color-primary)] transition-colors cursor-pointer"
              >
                <CornersIn size={14} />
                Exit focus
                <kbd className="hidden sm:inline font-mono text-[10px] text-[var(--color-muted-foreground)] border-l border-[var(--color-border)] pl-1.5 ml-0.5">
                  Esc
                </kbd>
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
          <div className="workspace-card">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(244,31,35,0.14),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(244,31,35,0.22),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
          {breadcrumbItems.length > 0 && <Breadcrumbs items={breadcrumbItems} />}

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0">
              {category && (
                <p className="krynn-kicker mb-2.5">
                  {category.name}
                </p>
              )}
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)] mb-2">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-[var(--color-muted-foreground)] leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            </div>

            {/* Workspace Toolbar */}
            <div className="relative flex items-center gap-2 shrink-0 sm:pt-1">
              {currentTool && (
                <button
                  type="button"
                  onClick={() =>
                    toggleFavorite(currentTool.categorySlug, currentTool.slug)
                  }
                  aria-label={pinned ? "Unpin from workbench" : "Pin to workbench"}
                  title={pinned ? "Unpin (P)" : "Pin to favorites (P)"}
                  className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    pinned
                      ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 shadow-[0_0_16px_rgba(244,31,35,0.22)]"
                      : "border-[var(--color-border)] bg-[var(--color-background)]/80 text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)]"
                  }`}
                >
                  <PushPin size={14} weight={pinned ? "fill" : "regular"} />
                  {pinned ? "Pinned" : "Pin"}
                </button>
              )}

              <button
                type="button"
                onClick={toggleFocusMode}
                title="Focus mode (F)"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/80 text-xs font-semibold text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <CornersOut size={14} />
                <span className="hidden sm:inline">Focus</span>
              </button>

              <button
                type="button"
                onClick={() => setShortcutsOpen((prev) => !prev)}
                aria-label="Keyboard shortcuts"
                title="Keyboard shortcuts (?)"
                className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/80 text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors shrink-0 cursor-pointer"
              >
                <Keyboard size={16} />
              </button>

              {shortcutsOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-72 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-lg)]">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--color-border)]">
                    <span className="text-xs font-semibold text-[var(--color-foreground)]">
                      Keyboard shortcuts
                    </span>
                    <button
                      type="button"
                      onClick={() => setShortcutsOpen(false)}
                      aria-label="Close shortcuts"
                      className="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {shortcutItems.map((item) => (
                      <div
                        key={item.keys}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-[var(--color-muted-foreground)]">
                          {item.label}
                        </span>
                        <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-foreground)] shrink-0">
                          {item.keys}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick-Switch Strip for Related Tools */}
          {quickSwitchTools.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex items-center gap-2 overflow-x-auto custom-scrollbar">
              <span className="text-[11px] font-medium text-[var(--color-muted-foreground)] whitespace-nowrap shrink-0 mr-1">
                Switch:
              </span>
              {quickSwitchTools.map((t) => (
                <Link
                  key={`${t.categorySlug}-${t.slug}`}
                  href={`/${t.categorySlug}/${t.slug}`}
                  className="px-3 py-1.5 text-xs font-medium rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/80 text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="workspace-card">{children}</div>

        <TrustStrip />

        <div className="space-y-8 pt-2">
          {howToUse.length > 0 && <HowToUse steps={howToUse} />}

          {completeGuide && completeGuide.length > 0 && (
            <section className="pt-8 border-t border-[var(--color-border)] space-y-6">
              {completeGuide.map((section, idx) => (
                <div key={idx} className="space-y-2.5">
                  <h2 className="text-lg font-bold text-[var(--color-foreground)]">
                    {section.heading}
                  </h2>
                  {section.body.map((paragraph, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-sm text-[var(--color-muted-foreground)] leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              ))}
            </section>
          )}

          {faq.length > 0 && <FAQ items={faq} />}

          {relatedTools.length > 0 && <RelatedTools tools={relatedTools} />}

          <UserReviews toolTitle={title} />
        </div>
      </div>

      {(schema || currentTool) && (
        <JsonLd
          id="tool-schema"
          data={schema || generateToolSchema(currentTool!)}
        />
      )}
      {faq.length > 0 && (
        <JsonLd id="tool-faq" data={generateFaqSchema(faq)} />
      )}
    </>
  );
}

interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  content: string;
}

export function UserReviews({ toolTitle }: { toolTitle: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(`reviews_${toolTitle}`);
    if (stored) {
      try {
        setReviews(JSON.parse(stored) as Review[]);
      } catch {
        setReviews([]);
      }
    } else {
      setReviews([]);
    }
  }, [toolTitle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;
    const newReview: Review = {
      id: Date.now().toString(),
      author: name.trim(),
      rating,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      content: content.trim(),
    };
    const updated = [newReview, ...reviews];
    localStorage.setItem(`reviews_${toolTitle}`, JSON.stringify(updated));
    setReviews(updated);
    setName("");
    setRating(5);
    setContent("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <section className="pt-8 border-t border-[var(--color-border)] space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--color-foreground)]">
          Feedback
        </h2>
        {averageRating && (
          <span className="font-mono text-xs text-[var(--color-muted-foreground)] tabular-nums">
            {averageRating} / 5 · {reviews.length}{" "}
            {reviews.length === 1 ? "note" : "notes"}
          </span>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
          {reviews.map((review) => (
            <div key={review.id} className="py-4 space-y-1.5">
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="font-semibold text-[var(--color-foreground)]">
                  {review.author}
                  <span className="font-normal text-[var(--color-muted-foreground)] ml-2">
                    · {review.date}
                  </span>
                </span>
                <span className="font-mono text-[var(--color-muted-foreground)] tabular-nums">
                  {review.rating}/5
                </span>
              </div>
              <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
                {review.content}
              </p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
              Your name
            </label>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
              Rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Good</option>
              <option value={3}>3 — Okay</option>
              <option value={2}>2 — Needs work</option>
              <option value={1}>1 — Poor</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
            Note
          </label>
          <textarea
            placeholder="Share what worked well or what could be improved."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={3}
          />
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className="btn-secondary">
            Save feedback
          </button>
          {submitted && (
            <span className="text-xs font-medium text-[var(--color-success)]">
              Saved locally.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
