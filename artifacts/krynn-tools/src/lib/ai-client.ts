/**
 * Krynn Tools AI Client
 * Multi-Tier Fail-Safe AI Generation Engine
 */

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  let errorDetails: string[] = [];

  // 1. Try Vercel Serverless Backend (/api/ai)
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.text) return data.text;
    } else {
      const errText = await response.text();
      errorDetails.push(`Serverless: ${response.status} ${errText.slice(0, 80)}`);
    }
  } catch (err: any) {
    errorDetails.push(`Serverless: ${err?.message || "Fetch failed"}`);
  }

  // 2. Pollinations AI POST (supports long prompts without 414 URL limits)
  try {
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
          { role: "user", content: prompt }
        ],
        model: "openai",
        seed: Math.floor(Math.random() * 1000000),
      }),
    });

    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) return text.trim();
    } else {
      const errText = await res.text();
      errorDetails.push(`Pollinations POST: ${res.status} ${errText.slice(0, 80)}`);
    }
  } catch (err: any) {
    errorDetails.push(`Pollinations POST: ${err?.message || "Network error"}`);
  }

  // 3. Pollinations AI GET Fallback (for short prompts)
  if (prompt.length < 1500) {
    try {
      const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction || "You are a helpful AI assistant.")}`;
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        if (text && text.trim()) return text.trim();
      } else {
        errorDetails.push(`Pollinations GET: ${res.status}`);
      }
    } catch (err: any) {
      errorDetails.push(`Pollinations GET: ${err?.message || "Fetch error"}`);
    }
  }

  // 4. Puter AI Public Chat Endpoint Fallback
  try {
    const res = await fetch("https://api.puter.com/v2/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
          { role: "user", content: prompt }
        ],
        model: "gpt-4o-mini",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data?.message?.content || data?.text;
      if (text) return text;
    }
  } catch (err: any) {
    errorDetails.push(`Puter AI: ${err?.message || "Failed"}`);
  }

  throw new Error(`AI generation error: ${errorDetails.join(" | ")}`);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
