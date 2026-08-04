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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS headers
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

  const nvidiaKey = process.env["NVIDIA_API_KEY"] || DEFAULT_NVIDIA_KEY;
  let errorLogs: string[] = [];

  for (const model of NVIDIA_MODELS) {
    try {
      console.log(`[NVIDIA Request] Model: ${model}, Key Snippet: ${nvidiaKey.slice(0, 10)}...`);
      const nvidiaRes = await callNVIDIA(model, messages, nvidiaKey);
      const resText = await nvidiaRes.text();
      console.log(`[NVIDIA Response] Model: ${model}, Status: ${nvidiaRes.status}, Body: ${resText}`);

      if (nvidiaRes.ok) {
        let data: any;
        try { data = JSON.parse(resText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: `nvidia/${model}`, status: nvidiaRes.status });
          return;
        }
      }
      errorLogs.push(`Model '${model}' -> HTTP ${nvidiaRes.status}: ${resText.slice(0, 200)}`);
    } catch (err: any) {
      console.error(`[NVIDIA Exception] Model: ${model}, Exception:`, err);
      errorLogs.push(`Model '${model}' Exception: ${err?.message || err}`);
    }
  }

  // Guaranteed fallback keyless engine (Pollinations AI) if NVIDIA key is invalid/revoked
  try {
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}?system=${encodeURIComponent(systemInstruction || "")}`;
    const polRes = await fetch(url);
    const polText = await polRes.text();
    if (polRes.ok && polText && polText.trim()) {
      res.status(200).json({ text: polText.trim(), engine: "pollinations/openai" });
      return;
    }
  } catch (e: any) {
    errorLogs.push(`Fallback Pollinations Engine Error: ${e?.message}`);
  }

  res.status(500).json({
    error: `NVIDIA API Request Failed. Diagnostics: ${errorLogs.join(" | ")}`,
  });
}
