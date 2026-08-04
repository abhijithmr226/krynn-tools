/**
 * Krynn Tools AI Client
 * Diagnostic Logging & Multi-Tier AI Generation Engine
 */

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  console.log("🚀 [AI Client] Prompt:", prompt.slice(0, 80));
  let clientErrors: string[] = [];

  // 1. Try Vercel Serverless Backend (/api/ai)
  try {
    console.log("📡 [AI Client] Fetching /api/ai serverless backend...");
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    const responseText = await response.text();
    console.log("📡 [AI Client] /api/ai Status Code:", response.status);
    console.log("📡 [AI Client] /api/ai Response Body:", responseText);

    if (response.ok) {
      let data: any;
      try { data = JSON.parse(responseText); } catch {}
      if (data?.text) return data.text;
    } else {
      let errorMsg = responseText;
      try {
        const json = JSON.parse(responseText);
        if (json.error) errorMsg = typeof json.error === "string" ? json.error : JSON.stringify(json.error);
      } catch {}
      clientErrors.push(`[Backend /api/ai HTTP ${response.status}] ${errorMsg}`);
    }
  } catch (err: any) {
    console.error("❌ [AI Client] /api/ai fetch exception:", err);
    clientErrors.push(`[Backend /api/ai Exception] ${err?.message || err}`);
  }

  // 2. Direct Pollinations AI GET Engine (CORS-friendly fallback)
  try {
    console.log("📡 [AI Client] Attempting Pollinations AI GET fallback...");
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction || "You are an AI assistant.")}`;
    const res = await fetch(url);
    const polText = await res.text();
    console.log("📡 [AI Client] Pollinations GET Status:", res.status);

    if (res.ok && polText && polText.trim()) {
      return polText.trim();
    } else {
      clientErrors.push(`[Pollinations GET HTTP ${res.status}] ${polText.slice(0, 100)}`);
    }
  } catch (err: any) {
    console.error("❌ [AI Client] Pollinations GET exception:", err);
    clientErrors.push(`[Pollinations GET Exception] ${err?.message || err}`);
  }

  // Surface the exact, unhidden diagnostic errors directly to console and caller!
  const finalError = clientErrors.join("\n\n");
  console.error("❌ [AI Client Diagnostics] Full Failure Trace:\n" + finalError);
  throw new Error(finalError);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
