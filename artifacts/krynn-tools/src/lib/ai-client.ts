/**
 * Krynn Tools AI Client
 * Multi-Tier Fail-Safe AI Generation Engine
 */

const POLLINATIONS_URL = "https://text.pollinations.ai/";

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  // 1. Primary: Serverless Backend Route (/api/ai)
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, systemInstruction }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.text) return data.text;
    }
  } catch (err) {
    console.warn("Backend /api/ai route call failed, attempting direct keyless AI engine:", err);
  }

  // 2. Direct Client-Side Keyless Fallback Engine (Pollinations AI)
  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  try {
    const res = await fetch(POLLINATIONS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
        model: "openai",
        seed: 42,
      }),
    });

    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) return text.trim();
    }
  } catch (err) {
    console.error("Direct client keyless AI engine failed:", err);
  }

  throw new Error("AI generation service temporarily busy. Please check your internet connection or try again in a few seconds.");
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
