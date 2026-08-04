/**
 * Krynn Tools AI Client
 * Puter.js Keyless AI + Serverless Multi-Tier Engine
 */

declare global {
  interface Window {
    puter?: {
      ai: {
        chat: (prompt: string, options?: { model?: string }) => Promise<any>;
      };
    };
    generateAIContent?: typeof generateAIContent;
  }
}

async function loadPuterScript(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.puter?.ai) return;

  const existingScript = document.querySelector('script[src="https://js.puter.com/v2/"]');
  if (existingScript) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v2/";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Puter AI script"));
    document.head.appendChild(script);
  });
}

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  console.log("🚀 [AI Client] Generating AI content...");
  let errors: string[] = [];

  // 1. Primary Engine: Puter.js Free AI Engine (GPT-4o-mini / Keyless / No CORS / 100% Free)
  try {
    console.log("📡 [AI Client] Trying Puter AI Engine...");
    await loadPuterScript();
    if (window.puter?.ai) {
      const fullPrompt = systemInstruction
        ? `[Instruction: ${systemInstruction}]\n\nTask: ${prompt}`
        : prompt;

      const response = await window.puter.ai.chat(fullPrompt, { model: "gpt-4o-mini" });
      const text = typeof response === "string" ? response : response?.text || response?.message?.content || response?.toString();
      if (text && text.trim()) {
        console.log("✅ [AI Client] Puter AI Success!");
        return text.trim();
      }
    }
  } catch (err: any) {
    console.warn("⚠️ Puter AI attempt failed:", err);
    errors.push(`Puter AI: ${err?.message || err}`);
  }

  // 2. Secondary Engine: Vercel Serverless Backend (/api/ai)
  try {
    console.log("📡 [AI Client] Trying /api/ai serverless backend...");
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    const responseText = await response.text();
    if (response.ok && !responseText.startsWith("<!DOCTYPE")) {
      let data: any;
      try { data = JSON.parse(responseText); } catch {}
      if (data?.text) {
        console.log("✅ [AI Client] Serverless /api/ai Success!");
        return data.text;
      }
    } else {
      errors.push(`Backend /api/ai [HTTP ${response.status}]: ${responseText.slice(0, 100)}`);
    }
  } catch (err: any) {
    errors.push(`Backend /api/ai Exception: ${err?.message || err}`);
  }

  const finalTrace = errors.join(" | ");
  console.error("❌ [AI Client Exhausted]:", finalTrace);
  throw new Error(`AI Service Unavailable. Trace: ${finalTrace}`);
}

if (typeof window !== "undefined") {
  window.generateAIContent = generateAIContent;
}
