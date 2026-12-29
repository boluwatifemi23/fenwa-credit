/* One interface, two model providers. Both return the raw JSON text plus token counts. */

export type ProviderName = "gemini" | "anthropic" | "offline";

export function activeProvider(): { name: ProviderName; model: string; reason?: string } {
  const want = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
  if (want === "anthropic") {
    if (process.env.ANTHROPIC_API_KEY) return { name: "anthropic", model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5" };
    return { name: "offline", model: "offline rules", reason: "No ANTHROPIC_API_KEY set" };
  }
  if (want === "gemini") {
    if (process.env.GEMINI_API_KEY) return { name: "gemini", model: process.env.GEMINI_MODEL ?? "gemini-3.5-flash" };
    return { name: "offline", model: "offline rules", reason: "No GEMINI_API_KEY set" };
  }
  return { name: "offline", model: "offline rules" };
}

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: ctrl.signal });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
    return json as Record<string, unknown>;
  } finally {
    clearTimeout(t);
  }
}

export async function callModel(p: { name: ProviderName; model: string }, system: string, user: string): Promise<{ text: string; tokens: number }> {
  if (p.name === "gemini") {
    const j = await post(`${process.env.GEMINI_BASE ?? "https://generativelanguage.googleapis.com"}/v1beta/models/${encodeURIComponent(p.model)}:generateContent`,
      { "x-goog-api-key": process.env.GEMINI_API_KEY! },
      {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      });
    const cand = (j.candidates as { content?: { parts?: { text?: string }[] } }[] | undefined)?.[0];
    const text = cand?.content?.parts?.map((x) => x.text ?? "").join("") ?? "";
    const tokens = (j.usageMetadata as { totalTokenCount?: number } | undefined)?.totalTokenCount ?? 0;
    return { text, tokens };
  }
  if (p.name === "anthropic") {
    const j = await post(`${process.env.ANTHROPIC_BASE ?? "https://api.anthropic.com"}/v1/messages`,
      { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01" },
      { model: p.model, max_tokens: 900, temperature: 0.2, system, messages: [{ role: "user", content: user }] });
    const text = (j.content as { type: string; text?: string }[] | undefined)?.filter((c) => c.type === "text").map((c) => c.text).join("") ?? "";
    const u = j.usage as { input_tokens?: number; output_tokens?: number } | undefined;
    return { text, tokens: (u?.input_tokens ?? 0) + (u?.output_tokens ?? 0) };
  }
  throw new Error("offline");
}

/** Models sometimes wrap JSON in ``` fences or add a sentence; take the first {...} block. */
export function extractJson(text: string) {
  const s = text.replace(/```(?:json)?/g, "");
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("No JSON in model reply");
  return JSON.parse(s.slice(a, b + 1));
}
