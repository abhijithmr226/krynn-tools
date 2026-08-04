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

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const DEFAULT_NVIDIA_KEY = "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";

const NVIDIA_MODELS = [
  "z-ai/glm-5.2",
  "meta/llama-3.3-70b-instruct",
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "deepseek-ai/deepseek-r1",
];

async function callNVIDIA(model: string, messages: Array<{ role: string; content: string }>, apiKey: string) {
  return fetch(NVIDIA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
    }),
  });
}

async function callPollinationsFree(prompt: string, systemInstruction?: string) {
  // 1. GET fallback
  try {
    const cleanPrompt = prompt.length > 800 ? prompt.slice(0, 800) + "..." : prompt;
    const url = `https://text.pollinations.ai/${encodeURIComponent(cleanPrompt)}?system=${encodeURIComponent(systemInstruction || "")}`;
    const res = await fetch(url);
    const text = await res.text();
    if (res.ok && text && text.trim() && !text.includes('"status":402')) {
      return text.trim();
    }
  } catch {}

  // 2. Free POST Models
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
      }
    } catch {}
  }
  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method === "GET") {
    res.status(200).json({ configured: true, endpoint: NVIDIA_URL, model: "z-ai/glm-5.2" });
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

  const { prompt, systemInstruction } = (parsedBody ?? {}) as {
    prompt?: string;
    systemInstruction?: string;
  };

  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "Prompt is required" });
    return;
  }

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  // 1. Try NVIDIA NIM Models
  const nvidiaKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;
  let nvidiaErrors: string[] = [];

  for (const model of NVIDIA_MODELS) {
    try {
      const nvidiaRes = await callNVIDIA(model, messages, nvidiaKey);
      const resText = await nvidiaRes.text();

      if (nvidiaRes.ok) {
        let data: any;
        try { data = JSON.parse(resText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: `nvidia/${model}` });
          return;
        }
      }
      nvidiaErrors.push(`[NVIDIA ${model} HTTP ${nvidiaRes.status}]: ${resText.slice(0, 100)}`);
    } catch (err: any) {
      nvidiaErrors.push(`[NVIDIA ${model} Exception]: ${err?.message || err}`);
    }
  }

  // 2. Guaranteed Keyless Free Engine Fallback
  try {
    const text = await callPollinationsFree(prompt, systemInstruction);
    if (text) {
      res.status(200).json({ text, engine: "pollinations/free" });
      return;
    }
  } catch (e: any) {
    nvidiaErrors.push(`[Pollinations Exception]: ${e?.message}`);
  }

  res.status(500).json({
    error: `NVIDIA & Free AI Engines Exhausted. Details: ${nvidiaErrors.join(" | ")}`,
  });
}
