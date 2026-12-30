import { useState, useMemo, useEffect } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import { useWorkspace } from "@/lib/workspace-store";
import { Copy, Check, ShieldCheck, ShieldWarning } from "@phosphor-icons/react";

interface Props {
  relatedTools: Array<{ name: string; slug: string; categorySlug: string }>;
  schema: object;
}

interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signatureHex: string;
  parts: [string, string, string];
}

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IktyeW5uIERldmVsb3BlciIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczNTQ1OTIwMCwiZXhwIjoxODkzNDU2MDAwfQ.9e-X1fA9zT6p8z4m6k1fH7xB3c2d5e8f1a4b7c0d3e6";

function decodeBase64UrlToBytes(str: string): Uint8Array {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) base64 += "=";
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function decodeBase64Url(str: string): string {
  const bytes = decodeBase64UrlToBytes(str);
  return new TextDecoder().decode(bytes);
}

function parseJwt(token: string): DecodedJwt {
  const rawParts = token.trim().split(".");
  if (rawParts.length !== 3) {
    throw new Error("A JWT must contain exactly 3 dot-separated segments (header.payload.signature).");
  }
  try {
    const header = JSON.parse(decodeBase64Url(rawParts[0])) as Record<string, unknown>;
    const payload = JSON.parse(decodeBase64Url(rawParts[1])) as Record<string, unknown>;
    const sigBytes = decodeBase64UrlToBytes(rawParts[2]);
    const signatureHex = Array.from(sigBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return {
      header,
      payload,
      signatureHex,
      parts: [rawParts[0], rawParts[1], rawParts[2]],
    };
  } catch {
    throw new Error("Unable to decode JWT segments. Ensure valid Base64URL JSON.");
  }
}

function formatEpoch(val: unknown): string | null {
  if (typeof val !== "number" || !Number.isFinite(val)) return null;
  const d = new Date(val * 1000);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().replace("T", " ").replace(".000Z", " UTC");
}

function formatRelativeSeconds(diffSec: number): string {
  const abs = Math.abs(diffSec);
  const d = Math.floor(abs / 86400);
  const h = Math.floor((abs % 86400) / 3600);
  const m = Math.floor((abs % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${Math.round(abs)}s`;
}

export default function JwtDecoderTool({ relatedTools, schema }: Props) {
  const { addHistoryEntry } = useWorkspace();
  const [input, setInput] = useState("");
  const [secret, setSecret] = useState("");
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "valid" | "invalid" | "unsupported">("idle");
  const [copied, setCopied] = useState("");

  const { decoded, error } = useMemo(() => {
    if (!input.trim()) return { decoded: null, error: "" };
    try {
      return { decoded: parseJwt(input), error: "" };
    } catch (e) {
      return {
        decoded: null,
        error: e instanceof Error ? e.message : "Invalid JWT token",
      };
    }
  }, [input]);

  // Verify HS256 signature locally with Web Crypto API when secret is supplied
  useEffect(() => {
    let cancelled = false;
    async function verify() {
      if (!decoded || !secret.trim()) {
        setVerifyStatus("idle");
        return;
      }
      const alg = String(decoded.header.alg ?? "");
      if (alg !== "HS256") {
        setVerifyStatus("unsupported");
        return;
      }
      try {
        const enc = new TextEncoder();
        const key = await crypto.subtle.importKey(
          "raw",
          enc.encode(secret),
          { name: "HMAC", hash: "SHA-256" },
          false,
          ["verify"]
        );
        const data = enc.encode(`${decoded.parts[0]}.${decoded.parts[1]}`);
        const rawSig = decodeBase64UrlToBytes(decoded.parts[2]);
        const sig = new Uint8Array(rawSig.length);
        sig.set(rawSig);
        const ok = await crypto.subtle.verify("HMAC", key, sig, data);
        if (!cancelled) setVerifyStatus(ok ? "valid" : "invalid");
      } catch {
        if (!cancelled) setVerifyStatus("invalid");
      }
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [decoded, secret]);

  const handleCopy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 1800);
  };

  const nowSec = Math.floor(Date.now() / 1000);
  const exp = typeof decoded?.payload.exp === "number" ? decoded.payload.exp : null;
  const iat = typeof decoded?.payload.iat === "number" ? decoded.payload.iat : null;
  const nbf = typeof decoded?.payload.nbf === "number" ? decoded.payload.nbf : null;
  const expired = exp !== null && exp < nowSec;

  return (
    <ToolLayout
      title="JWT Decoder Online Free"
      subtitle="Decode JSON Web Tokens instantly, inspect expiration claims, and verify HS256 signatures locally."
      categorySlug="dev"
      toolSlug="jwt-decoder"
      howToUse={[
        "Paste any JWT token — header, payload, and timestamps decode automatically.",
        "Review claim timestamps (iat, nbf, exp) and active/expired status.",
        "Optionally paste your HMAC secret to verify HS256 signatures locally with Web Crypto.",
      ]}
      faq={[
        {
          question: "Is my JWT token or secret sent to a server?",
          answer:
            "Never. Decoding and HS256 signature verification run entirely in your browser using native Web Crypto APIs.",
        },
        {
          question: "Which signing algorithms can be verified locally?",
          answer:
            "All JWTs can be decoded regardless of algorithm. Signature verification currently supports HS256 using your shared secret.",
        },
        {
          question: "How does expiration checking work?",
          answer:
            "The inspector compares the numeric exp claim against your device's current UTC clock and shows remaining or elapsed time.",
        },
      ]}
      relatedTools={relatedTools}
      schema={schema}
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-medium text-[var(--color-muted-foreground)]">
              Encoded JWT token
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setInput(SAMPLE_JWT);
                  addHistoryEntry("dev", "jwt-decoder", "Inspected sample HS256 JWT");
                }}
                className="text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
              >
                Load sample
              </button>
              {input && (
                <button
                  type="button"
                  onClick={() => {
                    setInput("");
                    setSecret("");
                  }}
                  className="text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0...."
            spellCheck={false}
            className="w-full h-32 font-mono text-xs sm:text-sm break-all resize-y"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-[var(--color-destructive)] bg-[var(--color-destructive)]/5 px-4 py-3 text-xs font-mono text-[var(--color-destructive)]">
            {error}
          </div>
        )}

        {decoded && (
          <div className="space-y-5 pt-2 border-t border-[var(--color-border)]">
            {/* Color-coded token breakdown */}
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 font-mono text-xs break-all leading-relaxed">
              <span className="text-[var(--color-primary)]">{decoded.parts[0]}</span>
              <span className="text-[var(--color-muted-foreground)]">.</span>
              <span className="text-sky-600 dark:text-sky-400">{decoded.parts[1]}</span>
              <span className="text-[var(--color-muted-foreground)]">.</span>
              <span className="text-emerald-600 dark:text-emerald-400">{decoded.parts[2]}</span>
            </div>

            {/* Claims Status Strip */}
            {(exp !== null || iat !== null || nbf !== null) && (
              <div className="grid gap-3 sm:grid-cols-3">
                {exp !== null && (
                  <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <div className="text-[11px] font-medium text-[var(--color-muted-foreground)]">
                      Expiration (exp)
                    </div>
                    <div
                      className={`text-sm font-semibold mt-0.5 tabular-nums ${
                        expired ? "text-[var(--color-destructive)]" : "text-[var(--color-success)]"
                      }`}
                    >
                      {expired
                        ? `Expired ${formatRelativeSeconds(nowSec - exp)} ago`
                        : `Valid · ${formatRelativeSeconds(exp - nowSec)} left`}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--color-muted-foreground)] mt-0.5">
                      {formatEpoch(exp)}
                    </div>
                  </div>
                )}
                {iat !== null && (
                  <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <div className="text-[11px] font-medium text-[var(--color-muted-foreground)]">
                      Issued at (iat)
                    </div>
                    <div className="text-sm font-semibold text-[var(--color-foreground)] mt-0.5 tabular-nums">
                      {formatRelativeSeconds(nowSec - iat)} ago
                    </div>
                    <div className="text-[11px] font-mono text-[var(--color-muted-foreground)] mt-0.5">
                      {formatEpoch(iat)}
                    </div>
                  </div>
                )}
                {nbf !== null && (
                  <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5">
                    <div className="text-[11px] font-medium text-[var(--color-muted-foreground)]">
                      Not before (nbf)
                    </div>
                    <div className="text-sm font-semibold text-[var(--color-foreground)] mt-0.5">
                      {nbf <= nowSec ? "Active" : `In ${formatRelativeSeconds(nbf - nowSec)}`}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--color-muted-foreground)] mt-0.5">
                      {formatEpoch(nbf)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Header & Payload Side-by-side */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--color-primary)]">Header</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(JSON.stringify(decoded.header, null, 2), "header")}
                    className="inline-flex items-center gap-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    {copied === "header" ? <Check size={12} weight="bold" /> : <Copy size={12} />}
                    {copied === "header" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="max-h-64 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 font-mono text-xs text-[var(--color-foreground)]">
                  {JSON.stringify(decoded.header, null, 2)}
                </pre>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-600 dark:text-sky-400">Payload</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(JSON.stringify(decoded.payload, null, 2), "payload")}
                    className="inline-flex items-center gap-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
                  >
                    {copied === "payload" ? <Check size={12} weight="bold" /> : <Copy size={12} />}
                    {copied === "payload" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="max-h-64 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 font-mono text-xs text-[var(--color-foreground)]">
                  {JSON.stringify(decoded.payload, null, 2)}
                </pre>
              </div>
            </div>

            {/* Signature Verification */}
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Signature verification (HS256 · local Web Crypto)
                </span>
                {verifyStatus === "valid" && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-success)]">
                    <ShieldCheck size={15} weight="fill" /> Signature verified
                  </span>
                )}
                {verifyStatus === "invalid" && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-destructive)]">
                    <ShieldWarning size={15} weight="fill" /> Invalid signature
                  </span>
                )}
                {verifyStatus === "unsupported" && (
                  <span className="text-xs text-[var(--color-muted-foreground)]">
                    Verification supported for HS256 tokens
                  </span>
                )}
              </div>
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Optional: paste HS256 secret to verify signature locally"
                className="font-mono text-xs sm:text-sm"
              />
              <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-mono text-[var(--color-muted-foreground)]">
                <span className="truncate">Hex: {decoded.signatureHex}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(decoded.signatureHex, "sig")}
                  className="shrink-0 text-[var(--color-foreground)] hover:text-[var(--color-primary)] cursor-pointer"
                >
                  {copied === "sig" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
