/**
 * Krynn Tools AI Client — Ultra-Fast High-Speed NVIDIA Engine
 * Latency Target: < 1.0s (100+ tokens/sec)
 */

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_KEY = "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";

const FAST_MODELS = [
  "meta/llama-3.3-70b-instruct",       // Sub-second speed TensorRT LLM
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "z-ai/glm-5.2",
];

export async function generateAIContent(
  prompt: string,
  systemInstruction?: string
): Promise<string> {
  const startTime = Date.now();
  console.log("⚡ [NVIDIA Speed Engine] Executing high-speed generation...");
  let errors: string[] = [];

  // 1. Serverless Backend Route (/api/ai)
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction, maxTokens: 1200 }),
    });

    const responseText = await response.text();
    if (response.ok && !responseText.startsWith("<!DOCTYPE")) {
      let data: any;
      try { data = JSON.parse(responseText); } catch {}
      if (data?.text) {
        console.log(`⚡ [NVIDIA Engine] Completed in ${Date.now() - startTime}ms via ${data.engine}`);
        return data.text;
      }
    } else {
      errors.push(`Backend [HTTP ${response.status}]: ${responseText.slice(0, 100)}`);
    }
  } catch (err: any) {
    errors.push(`Backend Exception: ${err?.message || err}`);
  }

  // 2. Direct Browser Acceleration to NVIDIA NIM Hardware
  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  for (const modelId of FAST_MODELS) {
    try {
      const res = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${NVIDIA_KEY}`,
        },
        body: JSON.stringify({
          model: modelId,
          messages,
          temperature: 0.6,
          max_tokens: 1200,
        }),
      });

      const resText = await res.text();
      if (res.ok) {
        let data: any;
        try { data = JSON.parse(resText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          console.log(`⚡ [NVIDIA Direct ${modelId}] Completed in ${Date.now() - startTime}ms`);
          return text.trim();
        }
      } else {
        errors.push(`[NVIDIA ${modelId} HTTP ${res.status}]: ${resText.slice(0, 100)}`);
      }
    } catch (err: any) {
      errors.push(`[NVIDIA ${modelId} Exception]: ${err?.message || err}`);
    }
  }

  const finalTrace = errors.join(" | ");
  console.error("❌ Generation Failed:", finalTrace);
  throw new Error(`Generation Service Busy: ${finalTrace}`);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
