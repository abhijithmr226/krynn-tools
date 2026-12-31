import { WifiSlash } from "@phosphor-icons/react";
import { useOnlineStatus } from "@/lib/pwa";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] md:bottom-5 left-[max(1rem,env(safe-area-inset-left,0px))] z-[240] inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-[#1A1305]/95 px-3.5 py-2 text-xs font-semibold text-amber-300 shadow-lg backdrop-blur-sm"
    >
      <WifiSlash size={14} weight="bold" />
      <span>Offline mode — browser tools still work</span>
    </div>
  );
}
