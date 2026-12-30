import { useState, useRef, useCallback, useEffect } from "react";
import QRCode from "qrcode";
import { ToolLayout } from "@/components/ToolLayout";
import { ToolPresetBar } from "@/components/tool/ToolPresetBar";
import { useWorkspace } from "@/lib/workspace-store";
import { DownloadSimple, Copy, Check } from "@phosphor-icons/react";

interface Props {
  title: string;
  subtitle: string;
  howToUse: string[];
  faq: Array<{ question: string; answer: string }>;
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

type QrMode = "url" | "wifi" | "email" | "phone";
type EcLevel = "L" | "M" | "Q" | "H";

const BUILT_IN_PRESETS: Array<{ label: string; values: Record<string, unknown> }> = [
  { label: "Classic Print", values: { size: 512, margin: 2, fgColor: "#000000", bgColor: "#ffffff", ecLevel: "M" } },
  { label: "Crimson Brand", values: { size: 512, margin: 2, fgColor: "#E8100A", bgColor: "#ffffff", ecLevel: "H" } },
  { label: "Obsidian Dark", values: { size: 512, margin: 2, fgColor: "#FFFFFF", bgColor: "#050507", ecLevel: "Q" } },
  { label: "Compact 256px", values: { size: 256, margin: 1, fgColor: "#000000", bgColor: "#ffffff", ecLevel: "M" } },
];

export default function QrCodeGeneratorTool({
  title,
  subtitle,
  howToUse,
  faq,
  relatedTools,
  schema,
}: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [mode, setMode] = useState<QrMode>("url");
  const [text, setText] = useState("https://www.krynntools.online");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [emailTo, setEmailTo] = useState("");
  const [emailSubj, setEmailSubj] = useState("");
  const [phone, setPhone] = useState("");

  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [ecLevel, setEcLevel] = useState<EcLevel>("M");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const buildPayload = useCallback(() => {
    if (mode === "wifi") {
      if (!wifiSsid.trim()) return "";
      const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
      return `WIFI:T:${wifiEnc};S:${esc(wifiSsid.trim())};P:${esc(wifiPass)};;`;
    }
    if (mode === "email") {
      if (!emailTo.trim()) return "";
      const q = emailSubj.trim() ? `?subject=${encodeURIComponent(emailSubj.trim())}` : "";
      return `mailto:${emailTo.trim()}${q}`;
    }
    if (mode === "phone") {
      if (!phone.trim()) return "";
      return `tel:${phone.trim().replace(/\s+/g, "")}`;
    }
    return text.trim();
  }, [mode, text, wifiSsid, wifiPass, wifiEnc, emailTo, emailSubj, phone]);

  const generate = useCallback(async (recordHistory = false) => {
    const payload = buildPayload();
    if (!payload) {
      setError("");
      setGenerated(false);
      return;
    }
    setError("");
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      await QRCode.toCanvas(canvas, payload, {
        width: size,
        margin,
        errorCorrectionLevel: ecLevel,
        color: { dark: fgColor, light: bgColor },
      });
      setGenerated(true);
      if (recordHistory) {
        addHistoryEntry("security", "qr-code-generator", `${mode.toUpperCase()} QR (${size}px, EC-${ecLevel})`);
      }
    } catch {
      setError("Failed to generate QR code. Try reducing text length or lowering error correction.");
      setGenerated(false);
    }
  }, [buildPayload, size, margin, ecLevel, fgColor, bgColor, mode, addHistoryEntry]);

  useEffect(() => {
    const timer = setTimeout(() => {
      generate(false);
    }, 120);
    return () => clearTimeout(timer);
  }, [generate]);

  const applyPreset = (values: Record<string, unknown>) => {
    if (typeof values.size === "number") setSize(values.size);
    if (typeof values.margin === "number") setMargin(values.margin);
    if (typeof values.fgColor === "string") setFgColor(values.fgColor);
    if (typeof values.bgColor === "string") setBgColor(values.bgColor);
    if (values.ecLevel === "L" || values.ecLevel === "M" || values.ecLevel === "Q" || values.ecLevel === "H") {
      setEcLevel(values.ecLevel);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-${mode}-${size}px.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    addHistoryEntry("security", "qr-code-generator", `Downloaded ${mode.toUpperCase()} PNG (${size}px)`);
  };

  const handleDownloadSvg = async () => {
    const payload = buildPayload();
    if (!payload) return;
    try {
      const svg = await QRCode.toString(payload, {
        type: "svg",
        margin,
        errorCorrectionLevel: ecLevel,
        color: { dark: fgColor, light: bgColor },
      });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `qr-${mode}.svg`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      addHistoryEntry("security", "qr-code-generator", `Downloaded ${mode.toUpperCase()} SVG`);
    } catch {
      setError("Could not export SVG.");
    }
  };

  const handleCopyPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ClipboardItem === "undefined") return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {
        setError("Clipboard image copy is not supported in this browser.");
      }
    });
  };

  return (
    <ToolLayout
      title={title}
      subtitle={subtitle}
      categorySlug="security"
      toolSlug="qr-code-generator"
      howToUse={howToUse}
      faq={faq}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-6">
        <ToolPresetBar
          categorySlug="security"
          toolSlug="qr-code-generator"
          currentValues={{ size, margin, fgColor, bgColor, ecLevel }}
          onApply={applyPreset}
          builtInPresets={BUILT_IN_PRESETS}
        />

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: "url" as const, label: "URL / Text" },
            { id: "wifi" as const, label: "Wi-Fi Network" },
            { id: "email" as const, label: "Email" },
            { id: "phone" as const, label: "Phone" },
          ]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                mode === tab.id
                  ? "bg-[var(--color-primary)] text-white shadow-[0_0_12px_rgba(244,31,35,0.35)]"
                  : "border border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Inputs */}
          <div className="lg:col-span-7 space-y-4">
            {mode === "url" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  URL or plain text
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="https://example.com or any text…"
                  rows={3}
                />
              </div>
            )}
            {mode === "wifi" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Network Name (SSID)
                  </label>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    placeholder="MyHomeWiFi"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Password
                  </label>
                  <input
                    type="text"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    placeholder="Network password"
                    disabled={wifiEnc === "nopass"}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Security
                  </label>
                  <select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")}>
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None (Open)</option>
                  </select>
                </div>
              </div>
            )}
            {mode === "email" && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="hello@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                    Subject (optional)
                  </label>
                  <input
                    type="text"
                    value={emailSubj}
                    onChange={(e) => setEmailSubj(e.target.value)}
                    placeholder="Quick inquiry"
                  />
                </div>
              </div>
            )}
            {mode === "phone" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 234 5678"
                />
              </div>
            )}

            {/* Styling & Export Settings */}
            <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  Resolution
                </label>
                <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  <option value={256}>256 × 256 px</option>
                  <option value={512}>512 × 512 px</option>
                  <option value={1024}>1024 × 1024 px</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  Error Correction
                </label>
                <select value={ecLevel} onChange={(e) => setEcLevel(e.target.value as EcLevel)}>
                  <option value="L">L — Low (7%)</option>
                  <option value="M">M — Medium (15%)</option>
                  <option value="Q">Q — Quartile (25%)</option>
                  <option value="H">H — High (30%)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  Foreground Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent shrink-0"
                  />
                  <input type="text" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="font-mono text-xs" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--color-muted-foreground)]">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--color-border)] bg-transparent shrink-0"
                  />
                  <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="font-mono text-xs" />
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--color-muted-foreground)] mb-1.5">
                  <span>Quiet Zone Margin</span>
                  <span className="font-mono tabular-nums">{margin} modules</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={6}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full accent-[var(--color-primary)] cursor-pointer"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-[var(--color-destructive)]">{error}</p>
            )}
          </div>

          {/* Right Live Preview & Exports */}
          <div className="lg:col-span-5 flex flex-col items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-5">
            <div className="flex-1 flex items-center justify-center w-full min-h-[240px]">
              <canvas
                ref={canvasRef}
                className={`max-w-full max-h-[240px] w-auto h-auto rounded-lg border border-[var(--color-border)] ${
                  generated ? "" : "hidden"
                }`}
              />
              {!generated && (
                <p className="text-xs text-[var(--color-muted-foreground)] text-center px-4">
                  Enter your {mode} details to preview the QR code live.
                </p>
              )}
            </div>

            {generated && (
              <div className="w-full space-y-2.5">
                <button type="button" onClick={handleDownloadPng} className="btn-primary w-full">
                  <DownloadSimple size={15} weight="bold" />
                  Download PNG ({size}px)
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={handleDownloadSvg} className="btn-secondary">
                    <DownloadSimple size={14} />
                    SVG
                  </button>
                  <button type="button" onClick={handleCopyPng} className="btn-secondary">
                    {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy PNG"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
