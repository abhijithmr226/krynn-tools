/**
 * Krynn Tools AI Client
 * Puter.js Keyless AI + Serverless Backend Engine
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

async function ensurePuterLoaded(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.puter?.ai) return true;

  if (!document.querySelector('script[src="https://js.puter.com/v2/"]')) {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v2/";
    script.async = true;
    document.head.appendChild(script);
  }

  // Poll for up to 3000ms for puter.ai to initialize
  for (let i = 0; i < 30; i++) {
    if (window.puter?.ai) return true;
    await new Promise((res) => setTimeout(res, 100));
  }
  return !!window.puter?.ai;
}

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  console.log("🚀 [AI Engine] Generating content for prompt:", prompt.slice(0, 50));
  let trace: string[] = [];

  // 1. Try Puter.js Free Browser Engine (GPT-4o-mini / Keyless / Instant)
  try {
    const loaded = await ensurePuterLoaded();
    if (loaded && window.puter?.ai) {
      console.log("📡 [AI Engine] Executing Puter.js client chat...");
      const fullPrompt = systemInstruction
        ? `[System Directive: ${systemInstruction}]\n\nUser Prompt: ${prompt}`
        : prompt;

      const res = await window.puter.ai.chat(fullPrompt, { model: "gpt-4o-mini" });
      const text = typeof res === "string" ? res : res?.text || res?.message?.content || res?.toString();
      if (text && text.trim()) {
        console.log("✅ [AI Engine] Puter.js generation successful!");
        return text.trim();
      }
    } else {
      trace.push("Puter script not ready within timeout");
    }
  } catch (err: any) {
    console.warn("⚠️ [AI Engine] Puter.js failed:", err);
    trace.push(`Puter AI: ${err?.message || err}`);
  }

  // 2. Try Vercel Serverless Backend (/api/ai)
  try {
    console.log("📡 [AI Engine] Calling /api/ai serverless backend...");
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
        console.log("✅ [AI Engine] Serverless /api/ai generation successful!");
        return data.text;
      }
    } else {
      trace.push(`Backend /api/ai [HTTP ${response.status}]: ${responseText.slice(0, 100)}`);
    }
  } catch (err: any) {
    console.warn("⚠️ [AI Engine] /api/ai failed:", err);
    trace.push(`Backend /api/ai: ${err?.message || err}`);
  }

  const errString = trace.join(" | ");
  console.error("❌ [AI Engine Error]:", errString);
  throw new Error(`AI generation currently busy. Please click generate again. (Details: ${errString})`);
}

if (typeof window !== "undefined") {
  window.generateAIContent = generateAIContent;
}
