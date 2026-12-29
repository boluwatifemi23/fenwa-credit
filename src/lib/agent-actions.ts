"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { drainOutbox } from "./crm/sync";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { runAgent } from "./agent";
import { processMessage } from "./agent/process";
import { activeProvider } from "./agent/providers";
import { TEST_CASES } from "./agent/test-cases";
import { searchKb, isRelevant } from "./knowledge";

export async function searchKnowledge(q: string) {
  const t = q.trim().slice(0, 300);
  if (!t) return null;
  const r = await searchKb(t, 5);
  return { method: r.method, model: r.model, hits: r.hits.map((h) => ({ ...h, relevant: isRelevant(r, h) })) };
}

const hits = new Map<string, number[]>();
async function limited(max = 10) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > max;
}

/** Playground: runs the agent and shows every step. Sends and saves nothing (FR-18). */
export async function tryAda(text: string, channel: "web" | "whatsapp" | "email", name: string) {
  if (await limited()) return { error: "Too many tries in a minute. Please wait a moment." };
  const t = text.trim().slice(0, 1000);
  if (!t) return { error: "Type a message first." };
  const d = await runAgent({ text: t, channel, customerName: name.trim().slice(0, 40) || "Customer" });
  return { decision: d };
}

export async function runUnread() {
  const unread = await db.select({ id: s.conversations.id }).from(s.conversations).where(isNull(s.conversations.action));
  let n = 0;
  for (const c of unread) {
    const [m] = await db.select({ id: s.messages.id }).from(s.messages)
      .where(and(eq(s.messages.conversationId, c.id), eq(s.messages.direction, "in"))).orderBy(sql`${s.messages.at} desc`).limit(1);
    if (m) { await processMessage(m.id); n++; }
  }
  after(async () => { try { await drainOutbox(); } catch (e) { console.error("Zoho sync failed", e); } });
  revalidatePath("/console");
  return n;
}

export async function providerInfo() {
  const p = activeProvider();
  return { name: p.name, model: p.model, reason: p.reason ?? null };
}

/** One test case at a time, so the page can show progress and respect free-tier rate limits. */
export async function runTestCase(i: number) {
  const c = TEST_CASES[i];
  if (!c) return null;
  const d = await runAgent({ text: c.text, channel: "whatsapp", customerName: "Test Customer" });
  return {
    i, text: d.input.clean, expected: { intent: c.intent, action: c.action, language: c.language, source: c.source },
    sourceDocs: d.knowledge.hits.filter((h) => h.relevant).map((h) => h.id.split("#")[0]),
    got: { intent: d.result.intent, action: d.action, language: d.result.language, confidence: d.result.confidence },
    rules: d.rules, model: d.meta.model, cached: d.meta.cached, ms: d.meta.ms,
  };
}

export async function saveTestRun(summary: { intent: number; action: number; language: number; total: number; model: string; safety: string }) {
  const value = JSON.stringify({ ...summary, at: new Date().toISOString() });
  await db.insert(s.settings).values({ key: "last_test_run", value }).onConflictDoUpdate({ target: s.settings.key, set: { value } });
  revalidatePath("/console/tests");
}
