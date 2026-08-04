/**
 * Krynn Tools AI Client
 * Fail-safe AI Content Generation using NVIDIA NIM API (GLM-5.2 Model)
 */

const DEFAULT_NVIDIA_KEY = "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";
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

const NVIDIA_MODELS = [
  "z-ai/glm-5.2",
  "meta/llama-3.3-70b-instruct",
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "deepseek-ai/deepseek-r1",
];

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  // 1. Try serverless backend route first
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
    console.warn("Backend API route call failed, attempting direct NVIDIA API client call:", err);
  }

  // 2. Direct client-side fail-safe to NVIDIA NIM API (GLM-5.2)
  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  let lastErrorMsg = "";

  for (const model of NVIDIA_MODELS) {
    try {
      const res = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${DEFAULT_NVIDIA_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          top_p: 1,
          max_tokens: 4096,
          seed: 42,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) return text;
      } else {
        const errData = await res.json().catch(() => ({}));
        lastErrorMsg = errData?.detail || errData?.message || `HTTP ${res.status}`;
      }
    } catch (e: any) {
      lastErrorMsg = e?.message || "Network error";
    }
  }

  throw new Error(lastErrorMsg ? `AI API Error: ${lastErrorMsg}` : "AI generation failed. Please try again.");
}
