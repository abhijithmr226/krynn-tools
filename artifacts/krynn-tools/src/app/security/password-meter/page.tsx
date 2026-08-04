import { useState, useMemo } from 'react';
import { ToolLayout } from '@/components/tool/ToolLayout';
import { generateToolSchema } from '@/lib/seo';
import { tools } from '@/lib/tools';
import { Shield, ShieldCheck, Lock, Copy, Check, Sparkle } from '@phosphor-icons/react';

const tool = tools.find(t => t.slug === 'password-meter' && t.categorySlug === 'security')!;

function calculateEntropy(password: string): { bits: number; crackTime: string; poolSize: number } {
  if (!password) return { bits: 0, crackTime: 'Instant', poolSize: 0 };

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  const bits = Math.round(password.length * Math.log2(poolSize || 1));
  const combinations = Math.pow(poolSize || 1, password.length);
  const guessesPerSecond = 1e10; // 10 Billion guesses/sec (modern GPU rig)
  const seconds = combinations / guessesPerSecond;

  let crackTime = 'Instant';
  if (seconds < 1) crackTime = 'Instant';
  else if (seconds < 60) crackTime = `${Math.round(seconds)} seconds`;
  else if (seconds < 3600) crackTime = `${Math.round(seconds / 60)} minutes`;
  else if (seconds < 86400) crackTime = `${Math.round(seconds / 3600)} hours`;
  else if (seconds < 31536000) crackTime = `${Math.round(seconds / 86400)} days`;
  else if (seconds < 31536000000) crackTime = `${Math.round(seconds / 31536000)} years`;
  else crackTime = 'Centuries+';

  return { bits, crackTime, poolSize };
}

export default function PasswordMeterPage() {
  const [password, setPassword] = useState('KrynnSecurity2026!#');
  const [copied, setCopied] = useState(false);

  const { bits, crackTime, poolSize } = useMemo(() => calculateEntropy(password), [password]);

  const strengthInfo = useMemo(() => {
    if (bits < 28) return { label: 'Very Weak', color: '#ef4444', percent: 20 };
    if (bits < 45) return { label: 'Weak', color: '#f97316', percent: 40 };
    if (bits < 60) return { label: 'Moderate', color: '#f59e0b', percent: 65 };
    if (bits < 80) return { label: 'Strong', color: '#10b981', percent: 85 };
    return { label: 'Unbreakable', color: '#6366f1', percent: 100 };
  }, [bits]);

  const generateRandom = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+';
    let newPass = '';
    for (let i = 0; i < 20; i++) {
      newPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(newPass);
  };

  const copyPassword = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title={tool.name}
      subtitle={tool.description}
      howToUse={tool.prerender?.steps || []}
      faq={tool.prerender?.faqs || []}
      relatedTools={[
        { name: 'Password Generator', slug: 'password-generator', categorySlug: 'security' },
        { name: 'Hash Generator', slug: 'hash-generator', categorySlug: 'security' },
      ]}
      schema={generateToolSchema(tool)}
      categorySlug="security"
      toolSlug="password-meter"
    >
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Lock size={16} className="text-primary" />
              Password Test Field
            </label>
            <button
              onClick={generateRandom}
              className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
            >
              <Sparkle size={12} />
              Generate Random
            </button>
          </div>
          <div className="relative">
            <input
              type="text"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Type password to test..."
              className="w-full font-mono text-sm p-4 pr-24 rounded-xl border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            />
            <button
              onClick={copyPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-muted text-xs font-semibold text-foreground hover:bg-primary hover:text-white transition-all flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Strength Progress Bar */}
        <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-foreground">Strength Level</span>
            <span className="font-bold text-sm px-3 py-1 rounded-full text-white" style={{ background: strengthInfo.color }}>
              {strengthInfo.label}
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full transition-all duration-500 rounded-full"
              style={{ width: `${strengthInfo.percent}%`, background: strengthInfo.color }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-center">
            <div className="p-3 rounded-xl bg-muted/50 border border-border">
              <div className="text-xs text-muted-foreground">Entropy Bits</div>
              <div className="font-mono text-lg font-bold text-foreground">{bits} bits</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50 border border-border">
              <div className="text-xs text-muted-foreground">Est. Crack Time</div>
              <div className="font-mono text-lg font-bold text-foreground">{crackTime}</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50 border border-border col-span-2 sm:col-span-1">
              <div className="text-xs text-muted-foreground">Character Pool</div>
              <div className="font-mono text-lg font-bold text-foreground">{poolSize} chars</div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
