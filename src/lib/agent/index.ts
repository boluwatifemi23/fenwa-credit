import { createHash } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { THRESHOLDS, productBySlug } from "@/lib/defaults";
import { firstName } from "@/lib/format";
import { redact } from "@/lib/redact";
import { offlineAnalyze, type KHit } from "./offline";
import { isRelevant, searchKb } from "@/lib/knowledge";
import { decide } from "./policy";
import { systemPrompt, userPrompt } from "./prompt";
import { activeProvider, callModel, extractJson } from "./providers";
import { renderTemplate } from "./render";
import { AgentResult, type AgentInput, type Decision } from "./types";

async function modelCallsToday() {
  const start = new Date(); start.setUTCHours(0, 0, 0, 0);
  const [r] = await db.select({ n: sql<number>`count(*)` }).from(s.integrationLog)
    .where(and(eq(s.integrationLog.service, "model"), eq(s.integrationLog.status, "ok"), gte(s.integrationLog.at, start.toISOString())));
  return r?.n ?? 0;
}

/** The six steps in TRD section 03. Saves nothing except the cache and the model call log. */
export async function runAgent(input: AgentInput): Promise<Decision> {
  const t0 = Date.now();
  // 1 Prepare
  const red = redact(input.text);
  const history = (input.history ?? []).map((h) => ({ ...h, body: redact(h.body).text }));
  const clean = red.text.trim();

  // 1b Look up: the 3 closest passages from Fenwa's documents (RAG)
  const kb = await searchKb(clean, 3);
  const hits: KHit[] = kb.hits.map((h) => ({ ...h, relevant: isRelevant(kb, h) }));
  const relevant = hits.filter((h) => h.relevant);

  // 2-5 Understand, extract, check, draft: one model call (or offline rules)
  let provider = activeProvider();
  let fallbackReason = provider.reason;
  const capReached = provider.name !== "offline" && (await modelCallsToday()) >= THRESHOLDS.dailyModelCap;
  if (capReached) { fallbackReason = "Daily model cap reached"; provider = { name: "offline", model: "offline rules" }; }

  let result: AgentResult | null = null;
  let tokens = 0;
  let cached = false;
  if (provider.name !== "offline") {
    const sys = systemPrompt();
    const usr = userPrompt({ ...input, history }, clean, relevant);
    const hash = createHash("sha256").update(`${provider.name}|${provider.model}|${sys}|${usr}`).digest("hex");
    const [hit] = await db.select().from(s.agentCache).where(eq(s.agentCache.hash, hash));
    if (hit) {
      result = AgentResult.parse(JSON.parse(hit.result)); tokens = hit.tokens; cached = true;
    } else {
      const c0 = Date.now();
      try {
        const out = await callModel(provider, sys, usr);
        result = AgentResult.parse(extractJson(out.text));
        tokens = out.tokens;
        await db.insert(s.agentCache).values({ hash, provider: provider.name, result: JSON.stringify(result), tokens, at: new Date().toISOString() }).onConflictDoNothing();
        await db.insert(s.integrationLog).values({ service: "model", direction: "out", status: "ok", ms: Date.now() - c0, summary: `${provider.model}: ${result.intent}, ${tokens} tokens`, at: new Date().toISOString() });
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        await db.insert(s.integrationLog).values({ service: "model", direction: "out", status: "failed", ms: Date.now() - c0, summary: `${provider.model} failed; offline rules used`, error: msg.slice(0, 500), at: new Date().toISOString() });
        fallbackReason = `Model call failed: ${msg.slice(0, 120)}`;
        provider = { name: "offline", model: "offline rules" };
      }
    }
  }
  if (!result) result = offlineAnalyze(input, clean, hits);
  // only passages retrieval judged relevant count as sources
  result.sources = result.sources.filter((id) => relevant.some((h) => h.id === id));
  if (input.customerName && !result.fields.name) result.fields.name = input.customerName;

  // 4 Check: code re-checks the missing list against the product checklist (FR-06)
  const productSlug = input.app?.product ?? result.product_guess ?? "trader-boost";
  const product = productBySlug(productSlug)!;
  const have = new Set([...Object.entries(input.app?.checklist ?? {}).filter(([, v]) => v).map(([k]) => k), ...result.documents_mentioned]);
  const missing = product.checklist.filter((k) => !have.has(k));
  const received = result.documents_mentioned.filter((k) => product.checklist.includes(k));
  const readiness = input.app
    ? Math.round(70 * (product.checklist.length - missing.length) / product.checklist.length + (input.app.amount ? 15 : 0) + 15)
    : result.readiness.score;

  // 6 Decide
  const d = decide(result, { clean, hidden: red.hidden, confidenceMin: THRESHOLDS.confidence, capReached, grounded: result.sources.length > 0 });
  const first = firstName(input.customerName ?? result.fields.name ?? "there");
  const reply = d.template
    ? renderTemplate(d.template, { firstName: first, ref: input.app?.ref, missing, received, product: productSlug })
    : d.action === "spam" ? "" : result.draft_reply || renderTemplate("faq_timing", { firstName: first, missing, received });

  return {
    input: { clean, hidden: red.hidden },
    result: { ...result, template: d.template as AgentResult["template"] },
    action: d.action, rules: d.rules, reply, missing, readiness,
    knowledge: { method: kb.method, model: kb.model, hits: hits.map((h) => ({ id: h.id, title: h.title, heading: h.heading, score: Math.round(h.score * 100) / 100, relevant: h.relevant, used: result!.sources.includes(h.id) })) },
    meta: { provider: provider.name, model: cached ? `${provider.model} (cached)` : provider.model, tokens, ms: Date.now() - t0, cached, costUsd: 0, fallbackReason },
  };
}
