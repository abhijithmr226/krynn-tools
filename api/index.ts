interface VercelRequest {
  method: string;
  body?: unknown;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
}
interface VercelResponse {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(data: unknown): void;
  end(): void;
}

/**
 * Ultra-Fast High-Speed NVIDIA NIM Engine (100+ tokens/sec)
 * Active API Key: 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
 */
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const DEFAULT_NVIDIA_KEY = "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";

// Ultra-Fast Speed-Optimized NVIDIA NIM Models
const FAST_NVIDIA_MODELS = [
  "meta/llama-3.3-70b-instruct",            // #1 TensorRT Accelerated (Sub-second speed)
  "nvidia/llama-3.1-nemotron-70b-instruct", // #2 NVIDIA Hardware Tuned
  "z-ai/glm-5.2",                           // #3 Flagship GLM 5.2
];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method === "GET") {
    res.status(200).json({ status: "online", speed: "ultra-fast", model: FAST_NVIDIA_MODELS[0] });
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let parsedBody = req.body;
  if (typeof parsedBody === "string") {
    try { parsedBody = JSON.parse(parsedBody); } catch { parsedBody = {}; }
  }

  const { prompt, systemInstruction, maxTokens = 1024 } = (parsedBody ?? {}) as {
    prompt?: string;
    systemInstruction?: string;
    maxTokens?: number;
  };

  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "Prompt parameter is required" });
    return;
  }

  const apiKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  let errors: string[] = [];

  for (const model of FAST_NVIDIA_MODELS) {
    try {
      const startTime = Date.now();
      const nvidiaRes = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.6,
          max_tokens: Math.min(maxTokens, 2048),
        }),
      });

      const responseText = await nvidiaRes.text();
      const latencyMs = Date.now() - startTime;

      if (nvidiaRes.ok) {
        let data: any;
        try { data = JSON.parse(responseText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          console.log(`⚡ [NVIDIA ${model}] Completed in ${latencyMs}ms`);
          res.status(200).json({
            text: text.trim(),
            engine: `nvidia/${model}`,
            latencyMs,
          });
          return;
        }
      } else {
        errors.push(`[${model} HTTP ${nvidiaRes.status}]: ${responseText.slice(0, 100)}`);
      }
    } catch (err: any) {
      errors.push(`[${model} Exception]: ${err?.message || err}`);
    }
  }

  res.status(500).json({
    error: `NVIDIA Acceleration Error: ${errors.join(" | ")}`,
  });
}
