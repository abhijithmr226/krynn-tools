/**
 * Krynn Tools AI Client
 * Multi-Tier Fail-Safe AI Generation Engine
 */

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  console.log("🚀 [AI Client] Prompt:", prompt.slice(0, 80));
  let clientErrors: string[] = [];

  // 1. Primary: Vercel Serverless Backend (/api/ai)
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    const responseText = await response.text();

    if (response.ok && !responseText.startsWith("<!DOCTYPE")) {
      let data: any;
      try { data = JSON.parse(responseText); } catch {}
      if (data?.text) return data.text;
    } else {
      let errorMsg = responseText.slice(0, 150);
      try {
        const json = JSON.parse(responseText);
        if (json.error) errorMsg = typeof json.error === "string" ? json.error : JSON.stringify(json.error);
      } catch {}
      clientErrors.push(`[Backend /api/ai HTTP ${response.status}] ${errorMsg}`);
    }
  } catch (err: any) {
    clientErrors.push(`[Backend /api/ai] ${err?.message || err}`);
  }

  // 2. Direct Pollinations GET Request (100% Free, Keyless & CORS-friendly)
  try {
    const cleanPrompt = prompt.length > 800 ? prompt.slice(0, 800) + "..." : prompt;
    const url = `https://text.pollinations.ai/${encodeURIComponent(cleanPrompt)}?system=${encodeURIComponent(systemInstruction || "You are a helpful AI assistant.")}`;
    const res = await fetch(url);
    const polText = await res.text();

    if (res.ok && polText && !polText.includes('"status":402') && !polText.includes("Payment Required")) {
      return polText.trim();
    } else {
      clientErrors.push(`[Pollinations GET ${res.status}] ${polText.slice(0, 100)}`);
    }
  } catch (err: any) {
    clientErrors.push(`[Pollinations GET] ${err?.message || err}`);
  }

  // 3. Direct Pollinations POST Request with Free Model ("pollinations" or "mistral")
  const freeModels = ["pollinations", "mistral", "qwen-coder"];
  for (const model of freeModels) {
    try {
      const res = await fetch("https://text.pollinations.ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
            { role: "user", content: prompt }
          ],
          model,
        }),
      });

      const text = await res.text();
      if (res.ok && text && text.trim() && !text.includes('"status":402')) {
        return text.trim();
      } else {
        clientErrors.push(`[Pollinations POST ${model} ${res.status}] ${text.slice(0, 80)}`);
      }
    } catch (err: any) {
      clientErrors.push(`[Pollinations POST ${model}] ${err?.message || err}`);
    }
  }

  const finalError = clientErrors.join("\n\n");
  console.error("❌ [AI Client Diagnostics]:\n" + finalError);
  throw new Error(finalError);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
