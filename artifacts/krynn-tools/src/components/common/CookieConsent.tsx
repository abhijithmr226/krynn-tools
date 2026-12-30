import { useState, useEffect, useRef } from "react";

export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 10000);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie-consent", "accepted");
    setShow(false);
  };

  const decline = () => {
    localStorage.setItem("cookie-consent", "declined");
    setShow(false);
  };

  useEffect(() => {
    if (show) {
      document.body.classList.add("has-cookie-banner");
    } else {
      document.body.classList.remove("has-cookie-banner");
      document.documentElement.style.removeProperty("--banner-height");
    }
    return () => {
      document.body.classList.remove("has-cookie-banner");
      document.documentElement.style.removeProperty("--banner-height");
    };
  }, [show]);

  useEffect(() => {
    if (!show || !bannerRef.current) return;
    const updateHeight = () => {
      if (bannerRef.current) {
        document.documentElement.style.setProperty(
          "--banner-height",
          `${bannerRef.current.offsetHeight}px`
        );
      }
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(bannerRef.current);
    return () => observer.disconnect();
  }, [show]);

  if (!show) return null;

  return (
    <div
      ref={bannerRef}
      className="fixed bottom-[calc(56px+env(safe-area-inset-bottom,0px))] md:bottom-0 left-0 right-0 z-50 border-t border-[var(--color-border)] bg-[var(--glass-bg)] backdrop-blur-md"
    >
      <div className="container-app py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] max-w-2xl">
          We use cookies for analytics and preferences. Your files are processed locally and never leave your browser.
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={decline} className="btn-secondary text-xs min-h-[36px] px-3.5 py-2">
            Decline
          </button>
          <button type="button" onClick={accept} className="btn-primary text-xs min-h-[36px] px-3.5 py-2">
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
