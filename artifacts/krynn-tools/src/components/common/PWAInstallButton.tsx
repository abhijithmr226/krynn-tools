import { useState } from "react";
import { DownloadSimple, X } from "@phosphor-icons/react";
import { usePWAInstall } from "@/lib/pwa";

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Install Krynn Tools as an offline app"
        className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--color-primary)]/45 bg-[var(--color-primary)]/12 text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-all cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? "h-9 w-9" : "h-9 px-3.5 text-xs font-semibold"
        }`}
        aria-label="Install app"
      >
        <DownloadSimple size={15} weight="bold" />
        {!compact && <span>Install</span>}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Install on iPhone / iPad"
          aria-label="Install on iOS"
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted-foreground)] hover:border-[var(--color-primary)] hover:text-[var(--color-foreground)] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? "h-9 w-9" : "h-9 px-3 text-xs font-semibold"
          }`}
        >
          <DownloadSimple size={15} weight="bold" />
          {!compact && <span>Install</span>}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[260] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xl)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[var(--color-foreground)]">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="p-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[var(--color-muted-foreground)] list-decimal pl-5">
                <li>
                  Tap the <strong className="text-[var(--color-foreground)]">Share</strong> icon in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[var(--color-foreground)]">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[var(--color-foreground)]">Add</strong> to launch Krynn Tools offline.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-primary w-full mt-5"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
