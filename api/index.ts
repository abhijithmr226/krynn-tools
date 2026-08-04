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
 * NVIDIA NIM API Specifications (build.nvidia.com/z-ai/glm-5.2)
 * Base URL: https://integrate.api.nvidia.com/v1/chat/completions
 * Model ID: z-ai/glm-5.2
 */
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const PRIMARY_MODEL = "z-ai/glm-5.2";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-NVIDIA-API-KEY");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method === "GET") {
    res.status(200).json({
      status: "online",
      model: PRIMARY_MODEL,
      endpoint: NVIDIA_URL,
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

  const { prompt, systemInstruction, customKey } = (parsedBody ?? {}) as {
    prompt?: string;
    systemInstruction?: string;
    customKey?: string;
  };

  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "Prompt parameter is required" });
    return;
  }

  const apiKey = customKey || process.env["NVIDIA_API_KEY"];

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  // If NVIDIA API Key is provided via Vercel env or user setting
  if (apiKey) {
    try {
      console.log(`[NVIDIA NIM] Requesting model: ${PRIMARY_MODEL}`);
      const nvidiaRes = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: PRIMARY_MODEL,
          messages,
          temperature: 0.7,
          max_tokens: 2048,
        }),
      });

      const responseText = await nvidiaRes.text();
      console.log(`[NVIDIA NIM] Status: ${nvidiaRes.status}, Response: ${responseText.slice(0, 150)}`);

      if (nvidiaRes.ok) {
        let data: any;
        try { data = JSON.parse(responseText); } catch {}
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          res.status(200).json({ text, engine: `nvidia/${PRIMARY_MODEL}` });
          return;
        }
      } else {
        res.status(nvidiaRes.status).json({
          error: `NVIDIA API (${PRIMARY_MODEL}) HTTP ${nvidiaRes.status}: ${responseText}`,
        });
        return;
      }
    } catch (err: any) {
      console.error(`[NVIDIA NIM Exception]:`, err);
      res.status(500).json({ error: `NVIDIA API Network Exception: ${err?.message || err}` });
      return;
    }
  }

  res.status(400).json({
    error: "NVIDIA API key not set. Please add NVIDIA_API_KEY to your Vercel Environment Variables.",
  });
}
