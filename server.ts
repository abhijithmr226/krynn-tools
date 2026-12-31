import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env["PORT"] || 3000);
const isProduction = process.env["NODE_ENV"] === "production";

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODELS = [
  "openai/gpt-oss-120b:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
];

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_MODELS = [
  "meta/llama-3.3-70b-instruct",
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "z-ai/glm-5.2",
];

app.get("/api/healthz", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/api/generate", (_req: Request, res: Response) => {
  const configured = Boolean(
    process.env["OPENROUTER_API_KEY"] || process.env["NVIDIA_API_KEY"]
  );
  res.json({ configured });
});

app.post("/api/generate", async (req: Request, res: Response) => {
  const { prompt, systemInstruction, maxTokens = 2048 } = (req.body ?? {}) as {
    prompt?: string;
    systemInstruction?: string;
    maxTokens?: number;
  };

  if (!prompt || typeof prompt !== "string") {
    res.status(400).json({ error: "Prompt is required" });
    return;
  }

  const openRouterKey = process.env["OPENROUTER_API_KEY"];
  const nvidiaKey = process.env["NVIDIA_API_KEY"];

  if (!openRouterKey && !nvidiaKey) {
    res.status(503).json({
      error:
        "AI service not configured. Set OPENROUTER_API_KEY or NVIDIA_API_KEY in your environment.",
    });
    return;
  }

  const messages: Array<{ role: string; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: "system", content: systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  let lastStatus = 500;

  if (openRouterKey) {
    for (const model of OPENROUTER_MODELS) {
      try {
        const fetchRes = await fetch(OPENROUTER_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openRouterKey}`,
            "HTTP-Referer": "https://krynntools.online",
            "X-Title": "Krynn Tools",
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.7,
            top_p: 0.95,
            max_tokens: Math.min(maxTokens, 8192),
          }),
        });
        if (fetchRes.ok) {
          const data = (await fetchRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const text = data?.choices?.[0]?.message?.content;
          if (text) {
            res.json({ text });
            return;
          }
        }
        lastStatus = fetchRes.status;
      } catch {
        // try next model
      }
    }
  }

  if (nvidiaKey) {
    for (const model of NVIDIA_MODELS) {
      try {
        const fetchRes = await fetch(NVIDIA_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${nvidiaKey}`,
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.6,
            max_tokens: Math.min(maxTokens, 2048),
          }),
        });
        if (fetchRes.ok) {
          const data = (await fetchRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const text = data?.choices?.[0]?.message?.content;
          if (text) {
            res.json({ text: text.trim(), engine: `nvidia/${model}` });
            return;
          }
        }
        lastStatus = fetchRes.status;
      } catch {
        // try next model
      }
    }
  }

  res
    .status(lastStatus)
    .json({ error: "AI generation failed. Please try again." });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, host: "0.0.0.0", allowedHosts: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Krynn Tools running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
