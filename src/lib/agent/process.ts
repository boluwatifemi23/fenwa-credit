import { desc, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { runAgent } from "./index";
import { enqueue } from "@/lib/crm/sync";

/** Run Ada on one saved inbound message and act on the decision (FR-04, FR-09, FR-15). */
export async function processMessage(messageId: number) {
  const [msg] = await db.select().from(s.messages).where(eq(s.messages.id, messageId));
  if (!msg || msg.direction !== "in") return null;
  const [conv] = await db.select().from(s.conversations).where(eq(s.conversations.id, msg.conversationId));
  const [contact] = await db.select().from(s.contacts).where(eq(s.contacts.id, conv.contactId));
  const [app] = await db.select().from(s.applications).where(eq(s.applications.conversationId, conv.id));
  const earlier = await db.select().from(s.messages).where(eq(s.messages.conversationId, conv.id)).orderBy(desc(s.messages.at)).limit(8);
  const history = earlier.filter((m) => m.id !== msg.id && m.status !== "held").reverse().map((m) => ({ direction: m.direction, body: m.body }));

  const d = await runAgent({
    text: msg.body, channel: msg.channel, customerName: contact.name, history,
    app: app ? { ref: app.ref, product: app.product, amount: app.amount, tenureMonths: app.tenureMonths, checklist: JSON.parse(app.checklist) } : null,
  });
  const now = new Date().toISOString();
  const [run] = await db.insert(s.agentRuns).values({
    messageId: msg.id, conversationId: conv.id, intent: d.result.intent, language: d.result.language, sentiment: d.result.sentiment,
    confidence: d.result.confidence, fields: JSON.stringify(d.result.fields), missing: JSON.stringify(d.missing), readiness: d.readiness,
    readinessReason: d.result.readiness.reason, draft: d.reply, templateUsed: d.result.template, suggestedAction: d.result.suggested_action,
    action: d.action, rulesFired: JSON.stringify(d.rules), sources: JSON.stringify(d.knowledge.hits.filter((h) => h.used)), model: d.meta.model, tokens: d.meta.tokens, ms: d.meta.ms, costUsd: d.meta.costUsd, at: now,
  }).returning({ id: s.agentRuns.id });

  if (d.action !== "spam" && d.reply) {
    await db.insert(s.messages).values({
      conversationId: conv.id, direction: "out", channel: msg.channel, author: "ada", body: d.reply,
      hasHiddenData: false, status: d.action === "send" ? "sent" : "held", at: new Date(Date.now() + 1000).toISOString(),
    });
  }
  // documents arriving tick the checklist; a complete file moves to review
  if (app) {
    const checklist = JSON.parse(app.checklist) as Record<string, boolean>;
    for (const k of d.result.documents_mentioned) if (k in checklist) checklist[k] = true;
    const done = Object.values(checklist).every(Boolean);
    const stage = app.stage === "new" ? "docs" : app.stage === "docs" && done ? "review" : app.stage;
    await db.update(s.applications).set({ checklist: JSON.stringify(checklist), stage, updatedAt: now }).where(eq(s.applications.id, app.id));
    if (stage !== app.stage) { try { await enqueue("application.stage", app.id); } catch (e) { console.error("Could not queue the Zoho stage update", e); } }
  }
  await db.update(s.conversations).set({
    intent: d.result.intent, action: d.action, lastMessageAt: now,
    status: d.action === "spam" ? "closed" : d.action === "send" ? "open" : "waiting",
  }).where(eq(s.conversations.id, conv.id));
  return { runId: run.id, decision: d };
}
