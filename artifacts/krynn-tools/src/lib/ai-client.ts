/**
 * Krynn Tools AI Client — NVIDIA NIM Flagship Catalog Engine
 * Catalog Source: build.nvidia.com/models
 */

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_KEY = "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";

const TOP_NVIDIA_MODELS = [
  "meta/llama-3.3-70b-instruct",       // #1 Best for Writing & Blogging
  "z-ai/glm-5.2",                      // #2 High Intelligence
  "deepseek-ai/deepseek-r1",           // #3 Advanced Logic & Reasoning
  "nvidia/llama-3.1-nemotron-70b-instruct", // #4 Nemotron 70B Optimization
  "qwen/qwen2.5-72b-instruct",        // #5 Multi-lingual Precision 72B
];

export async function generateAIContent(
  prompt: string,
  systemInstruction?: string,
  preferredModel?: string
): Promise<string> {
  console.log("🚀 [NVIDIA NIM Catalog] Generating AI content...");
  let errors: string[] = [];

  // 1. Primary Engine: Serverless Backend Route (/api/ai)
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemInstruction, model: preferredModel }),
    });

    const responseText = await response.text();
    if (response.ok && !responseText.startsWith("<!DOCTYPE")) {
      let data: any;
      try { data = JSON.parse(responseText); } catch {}
      if (data?.text) {
        console.log(`✅ [NVIDIA NIM Backend] Success! Engine: ${data.engine}`);
        return data.text;
      }
    } else {
      errors.push(`Backend /api/ai [HTTP ${response.status}]: ${responseText.slice(0, 150)}`);
    }
  } catch (err: any) {
    errors.push(`Backend /api/ai Exception: ${err?.message || err}`);
  }

  // 2. Direct Browser Fetch Fallback across Top NVIDIA NIM Models
  const modelsToTry = preferredModel
    ? [preferredModel, ...TOP_NVIDIA_MODELS.filter((m) => m !== preferredModel)]
    : TOP_NVIDIA_MODELS;

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  for (const modelId of modelsToTry) {
    try {
      console.log(`📡 [NVIDIA NIM Direct] Trying model: ${modelId}...`);
      const res = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${NVIDIA_KEY}`,
        },
        body: JSON.stringify({
          model: modelId,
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
          console.log(`✅ [NVIDIA NIM Direct] Model ${modelId} successful!`);
          return text.trim();
        }
      } else {
        errors.push(`[NVIDIA ${modelId} HTTP ${res.status}]: ${resText.slice(0, 120)}`);
      }
    } catch (err: any) {
      errors.push(`[NVIDIA ${modelId} Exception]: ${err?.message || err}`);
    }
  }

  const finalTrace = errors.join(" | ");
  console.error("❌ [NVIDIA NIM Generation Failed]:", finalTrace);
  throw new Error(`NVIDIA NIM API Error: ${finalTrace}`);
}

if (typeof window !== "undefined") {
  (window as any).generateAIContent = generateAIContent;
}
