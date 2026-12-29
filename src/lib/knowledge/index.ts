/* Retrieval for Ada (RAG). Each "## " section of a document is one chunk.
   With a Gemini key: chunks and questions are turned into embeddings and ranked by cosine similarity.
   Without one: a keyword ranking (BM25) is used, so retrieval still works. */
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { DOCS } from "./docs";

export type Chunk = { id: string; doc: string; title: string; heading: string; text: string };
export type Hit = Chunk & { score: number };
export type SearchResult = { hits: Hit[]; method: "embeddings" | "keywords"; model: string };

export const EMBED_MODEL = process.env.GEMINI_EMBED_MODEL ?? "gemini-embedding-001";
export const MIN_SCORE = { embeddings: Number(process.env.RAG_MIN_SCORE ?? 0.62), keywords: 0.4 };
const DIM = 768;

export function chunkDocs(): Chunk[] {
  const out: Chunk[] = [];
  for (const d of DOCS) {
    d.body.split(/^## /m).filter((x) => x.trim()).forEach((sec, i) => {
      const [heading, ...rest] = sec.split("\n");
      out.push({ id: `${d.slug}#${i + 1}`, doc: d.slug, title: d.title, heading: heading.trim(), text: rest.join(" ").trim() });
    });
  }
  return out;
}

// ---------- keyword ranking (BM25) ----------
const STOP = new Set("a an the and or of to in on for is are be i my me you your we our it this that with at as by if can do does how what when will would there any please pls abeg una dey na go fit wan e i'm".split(" "));
const SYN: Record<string, string> = { pay: "repay", payment: "repay", payments: "repay", repayment: "repay", repaying: "repay", early: "early", finish: "early", penalty: "penalty", charge: "fee", charges: "fee", fees: "fee", interest: "rate", rates: "rate", percent: "rate", registered: "cac", registration: "cac", collateral: "collateral", guarantee: "collateral", late: "late", owe: "late", default: "late", complain: "complaint", complaints: "complaint", ibadan: "state", abuja: "state", kano: "state", outside: "state", age: "years", old: "years", salary: "salary", data: "data", delete: "data", privacy: "data", long: "time", days: "time", fast: "time" };
const tok = (t: string) => t.toLowerCase().replace(/[^a-z0-9₦ ]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => SYN[w] ?? w.replace(/(ing|ed|s)$/, ""));

function keywordSearch(q: string, chunks: Chunk[], k: number): Hit[] {
  const docs = chunks.map((c) => tok(`${c.heading} ${c.heading} ${c.title} ${c.text}`));
  const avg = docs.reduce((a, d) => a + d.length, 0) / docs.length;
  const df = new Map<string, number>();
  for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) ?? 0) + 1);
  const qs = [...new Set(tok(q))];
  return chunks.map((c, i) => {
    const d = docs[i];
    let sc = 0;
    for (const w of qs) {
      const f = d.filter((x) => x === w).length;
      if (!f) continue;
      const idf = Math.log(1 + (docs.length - (df.get(w) ?? 0) + 0.5) / ((df.get(w) ?? 0) + 0.5));
      sc += idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.length / avg)));
    }
    return { ...c, score: sc / (sc + 4) }; // squash to 0..1 so it reads like a similarity
  }).sort((a, b) => b.score - a.score).slice(0, k);
}

// ---------- embeddings ----------
const cos = (a: number[], b: number[]) => {
  let d = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }
  return d / (Math.sqrt(x) * Math.sqrt(y) || 1);
};

async function embed(texts: string[], task: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const base = process.env.GEMINI_BASE ?? "https://generativelanguage.googleapis.com";
  const res = await fetch(`${base}/v1beta/models/${EMBED_MODEL}:batchEmbedContents`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({ requests: texts.map((text) => ({ model: `models/${EMBED_MODEL}`, content: { parts: [{ text }] }, taskType: task, outputDimensionality: DIM })) }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(j).slice(0, 200)}`);
  return (j.embeddings as { values: number[] }[]).map((e) => e.values);
}

/** Store the chunks; embed them too when a Gemini key is set. Safe to run again. */
export async function buildKb() {
  const chunks = chunkDocs();
  const now = new Date().toISOString();
  await db.delete(s.kbChunks);
  let vectors: number[][] | null = null;
  let error: string | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      vectors = [];
      for (let i = 0; i < chunks.length; i += 20) vectors.push(...(await embed(chunks.slice(i, i + 20).map((c) => `${c.title}: ${c.heading}. ${c.text}`), "RETRIEVAL_DOCUMENT")));
    } catch (e) { vectors = null; error = e instanceof Error ? e.message : String(e); }
  }
  await db.insert(s.kbChunks).values(chunks.map((c, i) => ({ ...c, embedding: vectors ? JSON.stringify(vectors[i]) : null, model: vectors ? EMBED_MODEL : null, updatedAt: now })));
  return { chunks: chunks.length, embedded: !!vectors, error };
}

/** Top k chunks for a question (FR: retrieval for RAG). */
export async function searchKb(q: string, k = 3): Promise<SearchResult> {
  const rows = await db.select().from(s.kbChunks);
  const chunks: Chunk[] = rows.length ? rows : chunkDocs();
  const embedded = rows.length > 0 && rows.every((r) => r.embedding);
  if (embedded && process.env.GEMINI_API_KEY) {
    try {
      const hash = createHash("sha256").update(`embed|${EMBED_MODEL}|${q}`).digest("hex");
      const [hit] = await db.select().from(s.agentCache).where(eq(s.agentCache.hash, hash));
      const qv: number[] = hit ? JSON.parse(hit.result) : (await embed([q], "RETRIEVAL_QUERY"))[0];
      if (!hit) await db.insert(s.agentCache).values({ hash, provider: "embed", result: JSON.stringify(qv), tokens: 0, at: new Date().toISOString() }).onConflictDoNothing();
      const hits = rows.map((r) => ({ id: r.id, doc: r.doc, title: r.title, heading: r.heading, text: r.text, score: cos(qv, JSON.parse(r.embedding!)) }))
        .sort((a, b) => b.score - a.score).slice(0, k);
      return { hits, method: "embeddings", model: EMBED_MODEL };
    } catch { /* fall through to keywords */ }
  }
  return { hits: keywordSearch(q, chunks, k), method: "keywords", model: "BM25 keywords" };
}

export const isRelevant = (r: SearchResult, h?: Hit) => !!h && h.score >= MIN_SCORE[r.method];
