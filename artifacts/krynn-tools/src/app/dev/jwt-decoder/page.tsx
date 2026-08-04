import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolMetadata, generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Copy, Check, Key, ShieldCheck, Clock, Warning } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'jwt-decoder' && t.categorySlug === 'dev')!;

const SAMPLE_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsZXggRG9lIiwicm9sZSI6ImRldmVsb3BlciIsImlhdCI6MTUxNjIzOTAyMiwiZXhwIjo0MDk4MTQ0MDAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

function base64UrlDecode(str: string): string {
  try {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    return decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch (e) {
    throw new Error('Invalid Base64Url string');
  }
}

export default function JwtDecoderPage() {
  const [jwt, setJwt] = useState(SAMPLE_JWT);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const decoded = useMemo(() => {
    if (!jwt.trim()) return null;
    const parts = jwt.trim().split('.');
    if (parts.length !== 3) {
      return { error: 'Invalid JWT structure: A valid JWT must contain 3 parts separated by dots (Header.Payload.Signature).' };
    }

    try {
      const headerObj = JSON.parse(base64UrlDecode(parts[0]));
      const payloadObj = JSON.parse(base64UrlDecode(parts[1]));

      let isExpired = false;
      let expDateStr = null;
      let iatDateStr = null;

      if (payloadObj && typeof payloadObj === 'object') {
        if (typeof payloadObj.exp === 'number') {
          const expMs = payloadObj.exp * 1000;
          expDateStr = new Date(expMs).toLocaleString();
          if (Date.now() > expMs) isExpired = true;
        }
        if (typeof payloadObj.iat === 'number') {
          iatDateStr = new Date(payloadObj.iat * 1000).toLocaleString();
        }
      }

      return {
        header: headerObj,
        payload: payloadObj,
        signature: parts[2],
        isExpired,
        expDateStr,
        iatDateStr,
        error: null,
      };
    } catch (err: any) {
      return { error: err.message || 'Failed to decode JWT string.' };
    }
  }, [jwt]);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <ToolLayout
      title={tool.name}
      subtitle={tool.description}
      howToUse={tool.prerender?.steps || []}
      faq={tool.prerender?.faqs || []}
      relatedTools={[
        { name: 'JSON Formatter', slug: 'json-formatter', categorySlug: 'dev' },
        { name: 'Base64 Encoder', slug: 'base64-encoder', categorySlug: 'dev' },
        { name: 'JSON to TypeScript', slug: 'json-to-typescript', categorySlug: 'dev' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="dev"
      toolSlug="jwt-decoder"
    >
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Key size={16} className="text-primary" />
              Encoded JWT Token
            </span>
            <button
              onClick={() => setJwt(SAMPLE_JWT)}
              className="text-xs text-primary hover:underline font-medium"
            >
              Load Sample Token
            </button>
          </label>
          <textarea
            value={jwt}
            onChange={e => setJwt(e.target.value)}
            rows={4}
            placeholder="Paste eyJhbGciOi..."
            className="w-full font-mono text-xs p-4 rounded-xl border border-border bg-muted/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>

        {decoded?.error ? (
          <div className="p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm flex items-center gap-3">
            <Warning size={20} className="shrink-0" />
            <p>{decoded.error}</p>
          </div>
        ) : decoded ? (
          <div className="space-y-6">
            {/* Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className={decoded.isExpired ? "text-amber-500" : "text-emerald-500"} />
                <div>
                  <div className="font-semibold text-sm">
                    {decoded.isExpired ? "Token Expired" : "Valid Structure & Active Token"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Algorithm: <span className="font-mono text-foreground font-medium">{decoded.header?.alg || "RS256"}</span>
                  </div>
                </div>
              </div>
              {decoded.expDateStr && (
                <div className="text-xs text-muted-foreground flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg border border-border">
                  <Clock size={14} />
                  <span>Expires: <strong className="text-foreground">{decoded.expDateStr}</strong></span>
                </div>
              )}
            </div>

            {/* Header Block */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-rose-500/10 border-b border-border">
                <span className="text-xs font-bold text-rose-500 uppercase tracking-wider">Header (Algorithm & Token Type)</span>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(decoded.header, null, 2), 'header')}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  {copiedSection === 'header' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  {copiedSection === 'header' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>

            {/* Payload Block */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-purple-500/10 border-b border-border">
                <span className="text-xs font-bold text-purple-500 uppercase tracking-wider">Payload (Data Claims & Data)</span>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(decoded.payload, null, 2), 'payload')}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  {copiedSection === 'payload' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  {copiedSection === 'payload' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 font-mono text-xs text-foreground overflow-x-auto">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>

            {/* Signature Block */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-sky-500/10 border-b border-border">
                <span className="text-xs font-bold text-sky-500 uppercase tracking-wider">Signature Verification String</span>
              </div>
              <div className="p-4 font-mono text-xs text-muted-foreground break-all">
                {decoded.signature}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ToolLayout>
  );
}
