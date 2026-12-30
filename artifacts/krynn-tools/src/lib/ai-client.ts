export async function generateAIContent(
  prompt: string,
  systemInstruction?: string
): Promise<string> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, systemInstruction }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    text?: string;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || "AI generation failed. Please try again.");
  }

  if (!data.text) {
    throw new Error("Empty response from AI service. Please try again.");
  }

  return data.text;
}
