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
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const DEFAULT_NVIDIA_KEY = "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";
const PRIMARY_MODEL = "z-ai/glm-5.2";

const FREE_MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
  "google/gemini-2.0-flash-exp:free",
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
    res.status(200).json({ status: "online", model: PRIMARY_MODEL, endpoint: NVIDIA_URL });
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

  let errors: string[] = [];

  // 1. NVIDIA NIM GLM-5.2 Engine
  const nvidiaKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;
  try {
    const nvidiaRes = await fetch(NVIDIA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${nvidiaKey}`,
      },
      body: JSON.stringify({
        model: PRIMARY_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    const resText = await nvidiaRes.text();
    if (nvidiaRes.ok) {
      let data: any;
      try { data = JSON.parse(resText); } catch {}
      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        res.status(200).json({ text, engine: `nvidia/${PRIMARY_MODEL}` });
        return;
      }
    } else {
      errors.push(`NVIDIA GLM-5.2 [HTTP ${nvidiaRes.status}]: ${resText.slice(0, 100)}`);
    }
  } catch (err: any) {
    errors.push(`NVIDIA Exception: ${err?.message || err}`);
  }

  // 2. OpenRouter Free Models Fallback
  const openrouterKey = process.env["OPENROUTER_API_KEY"];
  for (const model of FREE_MODELS) {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "HTTP-Referer": "https://krynntools.online",
        "X-Title": "Krynn Tools",
      };
      if (openrouterKey) {
        headers["Authorization"] = `Bearer ${openrouterKey}`;
      }

      const orRes = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({ model, messages, temperature: 0.7 }),
      });

      const orText = await orRes.text();
      if (orRes.ok) {
        let data: any;
        try { data = JSON.parse(orText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: model });
          return;
        }
      } else {
        errors.push(`OpenRouter ${model} [HTTP ${orRes.status}]: ${orText.slice(0, 80)}`);
      }
    } catch (err: any) {
      errors.push(`OpenRouter ${model} Exception: ${err?.message || err}`);
    }
  }

  res.status(500).json({
    error: `AI Generation Service Busy. Trace: ${errors.join(" | ")}`,
  });
}
