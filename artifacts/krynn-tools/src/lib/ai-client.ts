/**
 * Krynn Tools AI Client — NVIDIA NIM Engine
 * Model: z-ai/glm-5.2
 */

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_KEY = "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";
const MODEL_ID = "z-ai/glm-5.2";

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  console.log("🚀 [NVIDIA GLM-5.2] Generating AI content...");
  let errors: string[] = [];

  // 1. Primary Engine: Serverless Backend Route (/api/ai)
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
      if (data?.text) {
        console.log("✅ [NVIDIA GLM-5.2] Backend generation successful!");
        return data.text;
      }
    } else {
      errors.push(`Backend /api/ai [HTTP ${response.status}]: ${responseText.slice(0, 150)}`);
    }
  } catch (err: any) {
    errors.push(`Backend /api/ai Exception: ${err?.message || err}`);
  }

  // 2. Direct Browser Fetch Fallback to NVIDIA NIM API (GLM-5.2)
  try {
    console.log("📡 [NVIDIA GLM-5.2] Direct browser fetch to NVIDIA NIM API...");
    const messages: Array<{ role: string; content: string }> = [];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const res = await fetch(NVIDIA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${NVIDIA_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL_ID,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    const resText = await res.text();
    if (res.ok) {
      let data: any;
      try { data = JSON.parse(resText); } catch {}
      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        console.log("✅ [NVIDIA GLM-5.2] Direct NIM fetch successful!");
        return text.trim();
      }
    } else {
      errors.push(`Direct NVIDIA NIM [HTTP ${res.status}]: ${resText.slice(0, 150)}`);
    }
  } catch (err: any) {
    errors.push(`Direct NVIDIA NIM Exception: ${err?.message || err}`);
  }

  const finalTrace = errors.join(" | ");
  console.error("❌ [NVIDIA GLM-5.2 Generation Failed]:", finalTrace);
  throw new Error(`NVIDIA GLM-5.2 Error: ${finalTrace}`);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
