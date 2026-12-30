interface KrynnLogoProps {
  height?: number;
  className?: string;
}

export default function KrynnLogo({ height = 30, className = "" }: KrynnLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="Krynn Tools"
    >
      <img
        src="/favicon-96x96.png"
        alt=""
        aria-hidden="true"
        width={height}
        height={height}
        className="block shrink-0 object-contain drop-shadow-[0_0_10px_rgba(244,31,35,0.45)]"
        style={{ width: height, height }}
      />
      <span className="flex flex-col leading-[0.95] tracking-[0.04em]">
        <span className="text-[14px] font-extrabold text-[var(--color-foreground)]">
          KRYNN
        </span>
        <span className="text-[10px] font-semibold text-[var(--color-muted-foreground)] tracking-[0.22em]">
          TOOLS
        </span>
      </span>
    </span>
  );
}
