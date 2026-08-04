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
 * Top NVIDIA NIM Models Catalog (build.nvidia.com/models)
 * Active API Key: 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
 */
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const DEFAULT_NVIDIA_KEY = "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";

const TOP_NVIDIA_MODELS = [
  "meta/llama-3.3-70b-instruct",       // #1 Flagship for natural writing & blogs
  "z-ai/glm-5.2",                      // #2 High intelligence & reasoning
  "deepseek-ai/deepseek-r1",           // #3 Advanced reasoning & logic
  "nvidia/llama-3.1-nemotron-70b-instruct", // #4 NVIDIA optimized Nemotron 70B
  "qwen/qwen2.5-72b-instruct",        // #5 High precision multi-lingual 72B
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
    res.status(200).json({
      status: "online",
      engine: "NVIDIA NIM Catalog",
      primaryModel: TOP_NVIDIA_MODELS[0],
      availableModels: TOP_NVIDIA_MODELS,
    });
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

  const { prompt, systemInstruction, model: requestedModel } = (parsedBody ?? {}) as {
    prompt?: string;
    systemInstruction?: string;
    model?: string;
  };

  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "Prompt is required" });
    return;
  }

  const apiKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  const modelList = requestedModel
    ? [requestedModel, ...TOP_NVIDIA_MODELS.filter((m) => m !== requestedModel)]
    : TOP_NVIDIA_MODELS;

  let errors: string[] = [];

  for (const model of modelList) {
    try {
      console.log(`[NVIDIA NIM Catalog] Querying model: ${model}`);
      const nvidiaRes = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 2048,
        }),
      });

      const responseText = await nvidiaRes.text();
      console.log(`[NVIDIA NIM ${model}] HTTP Status: ${nvidiaRes.status}`);

      if (nvidiaRes.ok) {
        let data: any;
        try { data = JSON.parse(responseText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: `nvidia/${model}` });
          return;
        }
      } else {
        errors.push(`[${model} HTTP ${nvidiaRes.status}]: ${responseText.slice(0, 120)}`);
      }
    } catch (err: any) {
      console.error(`[NVIDIA NIM ${model} Exception]:`, err);
      errors.push(`[${model} Exception]: ${err?.message || err}`);
    }
  }

  res.status(500).json({
    error: `NVIDIA NIM Catalog Service Busy. Details: ${errors.join(" | ")}`,
  });
}
