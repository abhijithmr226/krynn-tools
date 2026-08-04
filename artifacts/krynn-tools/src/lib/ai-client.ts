/**
 * Krynn Tools AI Client
 * Powered by NVIDIA NIM API (GLM-5.2 Model) with fallback serverless engine
 */

export async function generateAIContent(prompt: string, systemInstruction?: string): Promise<string> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, systemInstruction }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `AI generation request failed with status ${response.status}`);
  }

  const data = await response.json();
  if (!data.text) {
    throw new Error("No response generated from AI engine.");
  }

  return data.text;
}
