import { useState } from "react";
import { Link } from "wouter";
import KrynnLogo from "../common/KrynnLogo";
import { categories } from "@/lib/tools";
import {
  ArrowRight,
  Check,
  EnvelopeSimple,
  Heart,
  LinkedinLogo,
  InstagramLogo,
  GithubLogo,
  Globe,
} from "@phosphor-icons/react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      localStorage.setItem("krynn_updates_email", email.trim());
    } catch {
      // ignore storage errors
    }
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="footer-band">
      <div className="container-app py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <KrynnLogo height={28} />
            </Link>
            <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed">
              Fast. Private. Free.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://linkedin.com/in/abhijithmr226"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors"
              >
                <LinkedinLogo size={15} weight="fill" />
              </a>
              <a
                href="https://github.com/abhijithmr226/krynn-tools"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors"
              >
                <GithubLogo size={15} weight="fill" />
              </a>
              <a
                href="https://instagram.com/krynnlabs"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors"
              >
                <InstagramLogo size={15} weight="fill" />
              </a>
              <Link
                href="/settings"
                aria-label="Settings"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors"
              >
                <Globe size={15} weight="bold" />
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-foreground)]">
              Categories
            </h3>
            <ul className="space-y-2.5">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/${cat.slug}`}
                    className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/search"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline pt-0.5"
                >
                  View All Categories <ArrowRight size={11} weight="bold" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-foreground)]">
              Company
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/about" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/trending-news" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Trending News
                </Link>
              </li>
              <li>
                <Link href="/settings" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-foreground)]">
              Legal
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/privacy-policy" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors">
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Stay Updated */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-foreground)]">
              <EnvelopeSimple size={17} weight="fill" className="text-[var(--color-primary)]" />
              Stay Updated
            </h3>
            <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">
              Get the latest tools and updates.
            </p>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-500">
                <Check size={14} weight="bold" /> Saved locally for updates.
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1 focus-within:border-[var(--color-primary)] transition-colors"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for updates"
                  className="flex-1 bg-transparent border-0 px-3 text-xs text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-0"
                  style={{ border: "none", boxShadow: "none", minHeight: "34px", background: "transparent", padding: "0 0.75rem" }}
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF2E33] to-[#C80B07] text-white shadow-[0_0_14px_rgba(244,31,35,0.45)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <ArrowRight size={14} weight="bold" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--color-muted-foreground)]">
          <p>&copy; {new Date().getFullYear()} Krynn Tools. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Made with <Heart size={13} weight="fill" className="text-[var(--color-primary)]" /> for the web
          </p>
        </div>
      </div>
    </footer>
  );
}
