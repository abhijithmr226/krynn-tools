import { useState, useEffect, useRef } from "react";

interface AdSlotProps {
  position: "below-tool" | "in-content" | "sidebar" | "mobile-anchor";
  className?: string;
  slotId?: string;
}

// Google AdSense Client ID (configured via environment variable or default publisher ID)
const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT_ID || "ca-pub-0000000000000000";

function AdSenseUnit({ slot, format = "auto", responsive = true }: { slot?: string; format?: string; responsive?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [adPushed, setAdPushed] = useState(false);

  useEffect(() => {
    if (!slot || adPushed) return;

    try {
      if (typeof window !== "undefined") {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        setAdPushed(true);
      }
    } catch (e) {
      console.warn("AdSense push error:", e);
    }
  }, [slot, adPushed]);

  if (!slot) {
    return null;
  }

  return (
    <div ref={containerRef} className="flex flex-col items-center w-full min-h-[90px] justify-center overflow-hidden">
      <div className="text-center text-[10px] font-medium text-[var(--color-muted-foreground)] mb-1.5 uppercase tracking-wider">
        Advertisement
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
}

export default function AdSlot({ position, className = "", slotId }: AdSlotProps) {
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    setVisible(true);
  }, []);

  if (!visible || dismissed) return null;

  if (position === "mobile-anchor") {
    if (!isMobile) return null;
    return (
      <div className="fixed bottom-16 left-0 right-0 z-50 pointer-events-none px-4">
        <div className="relative flex flex-col items-center border border-[var(--color-border)] bg-[var(--color-card)] p-2 shadow-lg pointer-events-auto mx-auto max-w-[340px] rounded-xl">
          <button
            onClick={() => setDismissed(true)}
            className="absolute -top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-muted)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-border)] transition-colors duration-200 cursor-pointer z-10"
            aria-label="Close advertisement"
          >
            <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <AdSenseUnit slot={slotId} format="horizontal" responsive={false} />
        </div>
      </div>
    );
  }

  return (
    <div className={`my-6 ${className}`}>
      <div className="flex justify-center">
        <AdSenseUnit slot={slotId} />
      </div>
    </div>
  );
}

