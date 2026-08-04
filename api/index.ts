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

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const OPENROUTER_MODELS = [
  "openai/gpt-oss-120b:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "meta-llama/llama-3.3-70b-instruct:free",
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

async function callOpenRouter(body: object, apiKey: string) {
  return fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://krynntools.online",
      "X-Title": "Krynn Tools",
    },
    body: JSON.stringify(body),
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Health check
  if (req.method === "GET") {
    res.status(200).json({ configured: true, model: "z-ai/glm-5.2" });
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  let parsedBody = req.body;
  if (typeof parsedBody === "string") {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      parsedBody = {};
    }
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

  // 1. Try Primary Engine: NVIDIA NIM API (GLM-5.2 & Llama 3.3)
  const nvidiaKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;
  let nvidiaErrors: string[] = [];

  for (const model of NVIDIA_MODELS) {
    try {
      const nvidiaRes = await callNVIDIA(model, messages, nvidiaKey);
      if (nvidiaRes.ok) {
        const data = (await nvidiaRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: `nvidia/${model}` });
          return;
        }
      } else {
        const errText = await nvidiaRes.text();
        console.error(`NVIDIA API [${model}] HTTP ${nvidiaRes.status}:`, errText);
        nvidiaErrors.push(`[${model}] HTTP ${nvidiaRes.status}: ${errText.slice(0, 150)}`);
      }
    } catch (err: any) {
      console.error(`NVIDIA API [${model}] exception:`, err);
      nvidiaErrors.push(`[${model}] ${err?.message || "Fetch failed"}`);
    }
  }

  // 2. Fallback Engine: OpenRouter API
  const openrouterKey = process.env["OPENROUTER_API_KEY"];
  if (openrouterKey) {
    for (const model of OPENROUTER_MODELS) {
      try {
        const body = {
          model,
          messages,
          temperature: 0.7,
          top_p: 0.95,
          max_tokens: 8192,
        };
        const fetchRes = await callOpenRouter(body, openrouterKey);
        if (fetchRes.ok) {
          const data = (await fetchRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const text = data?.choices?.[0]?.message?.content;
          if (text) {
            res.status(200).json({ text, engine: model });
            return;
          }
        }
      } catch {
        continue;
      }
    }
  }

  res.status(500).json({ error: nvidiaErrors.join(" | ") || "AI generation failed. Please try again." });
}
