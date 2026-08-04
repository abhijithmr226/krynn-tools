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
const POLLINATIONS_URL = "https://text.pollinations.ai/";

const NVIDIA_MODELS = [
  "z-ai/glm-5.2",
  "meta/llama-3.3-70b-instruct",
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "deepseek-ai/deepseek-r1",
];

const OPENROUTER_MODELS = [
  "openai/gpt-oss-120b:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemini-2.0-flash-exp:free",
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

async function callPollinations(prompt: string, systemInstruction?: string) {
  try {
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction || "")}`;
    const res = await fetch(url);
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) return text.trim();
    }
  } catch {
    // try POST fallback
  }

  const res = await fetch(POLLINATIONS_URL, {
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
  return null;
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

  // 1. Try NVIDIA NIM API if key is available
  const nvidiaKey = process.env["NVIDIA_API_KEY"];
  if (nvidiaKey) {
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
        }
      } catch (err) {
        console.warn(`NVIDIA model ${model} failed:`, err);
      }
    }
  }

  // 2. Try OpenRouter API if key is available
  const openrouterKey = process.env["OPENROUTER_API_KEY"];
  if (openrouterKey) {
    for (const model of OPENROUTER_MODELS) {
      try {
        const body = { model, messages, temperature: 0.7, max_tokens: 4096 };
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

  // 3. Guaranteed Keyless Fallback Engine (Pollinations AI)
  try {
    const text = await callPollinations(prompt, systemInstruction);
    if (text) {
      res.status(200).json({ text, engine: "pollinations/openai" });
      return;
    }
  } catch (err) {
    console.error("Pollinations AI engine failed:", err);
  }

  res.status(500).json({ error: "AI generation service busy. Please try again." });
}
