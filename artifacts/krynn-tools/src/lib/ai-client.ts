/**
 * Krynn Tools AI Client
 * Multi-Tier Fail-Safe AI Generation Engine
 */

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  // 1. Serverless Backend Route (/api/ai)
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
    console.warn("Backend /api/ai route call failed, trying direct client AI engine:", err);
  }

  // 2. Direct Client-Side GET Request to Pollinations AI (100% CORS-friendly & keyless)
  try {
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction || "You are a helpful AI assistant.")}`;
    const res = await fetch(url);
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) return text.trim();
    }
  } catch (err) {
    console.error("Direct GET client AI engine failed:", err);
  }

  // 3. Direct Client-Side POST Request Fallback to Pollinations AI
  try {
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          ...(systemInstruction ? [{ role: "system", content: systemInstruction }] : []),
          { role: "user", content: prompt }
        ],
        model: "openai",
      }),
    });

    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) return text.trim();
    }
  } catch (err) {
    console.error("Direct POST client AI engine failed:", err);
  }

  throw new Error("AI generation temporarily unavailable. Please try clicking generate again.");
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
