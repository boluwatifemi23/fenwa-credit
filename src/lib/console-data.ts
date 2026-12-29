import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import type { Product, ChecklistItem } from "./defaults";

export type InboxFilter = { channel?: string; action?: string; status?: string; q?: string };

export async function getInbox(f: InboxFilter = {}) {
  const where = [];
  if (f.channel && ["web", "whatsapp", "email"].includes(f.channel)) where.push(eq(s.conversations.channel, f.channel as "web"));
  if (f.status && ["open", "waiting", "closed"].includes(f.status)) where.push(eq(s.conversations.status, f.status as "open"));
  if (f.action === "unread") where.push(sql`${s.conversations.action} is null`);
  else if (f.action) where.push(eq(s.conversations.action, f.action));
  if (f.q) where.push(sql`lower(${s.contacts.name}) like ${"%" + f.q.toLowerCase() + "%"}`);

  const rows = await db.select({
    id: s.conversations.id, channel: s.conversations.channel, status: s.conversations.status, intent: s.conversations.intent,
    action: s.conversations.action, officerId: s.conversations.officerId, lastMessageAt: s.conversations.lastMessageAt,
    origin: s.conversations.origin, name: s.contacts.name, business: s.contacts.businessName,
  }).from(s.conversations).innerJoin(s.contacts, eq(s.contacts.id, s.conversations.contactId))
    .where(where.length ? and(...where) : undefined).orderBy(desc(s.conversations.lastMessageAt));

  const ids = rows.map((r) => r.id);
  if (!ids.length) return [];
  const lastMsgs = await db.select({ conversationId: s.messages.conversationId, body: s.messages.body, direction: s.messages.direction, at: s.messages.at, hidden: s.messages.hasHiddenData })
    .from(s.messages).where(and(inArray(s.messages.conversationId, ids), ne(s.messages.status, "held"))).orderBy(desc(s.messages.at));
  const runs = await db.select({ conversationId: s.agentRuns.conversationId, readiness: s.agentRuns.readiness, language: s.agentRuns.language, confidence: s.agentRuns.confidence })
    .from(s.agentRuns).where(inArray(s.agentRuns.conversationId, ids)).orderBy(desc(s.agentRuns.at));
  const apps = await db.select({ conversationId: s.applications.conversationId, ref: s.applications.ref, amount: s.applications.amount, product: s.applications.product })
    .from(s.applications).where(inArray(s.applications.conversationId, ids));
  const first = <T extends { conversationId: number }>(list: T[], id: number) => list.find((x) => x.conversationId === id);
  return rows.map((r) => ({ ...r, last: first(lastMsgs, r.id), run: first(runs, r.id), app: first(apps, r.id) }));
}
export type InboxRow = Awaited<ReturnType<typeof getInbox>>[number];

export async function getStats() {
  const [c] = await db.select({
    open: sql<number>`sum(case when ${s.conversations.status} != 'closed' then 1 else 0 end)`,
    needsOfficer: sql<number>`sum(case when ${s.conversations.action} = 'approve' and ${s.conversations.status} != 'closed' then 1 else 0 end)`,
    escalated: sql<number>`sum(case when ${s.conversations.action} = 'escalate' and ${s.conversations.status} != 'closed' then 1 else 0 end)`,
    unread: sql<number>`sum(case when ${s.conversations.action} is null then 1 else 0 end)`,
  }).from(s.conversations);
  const [r] = await db.select({
    runs: sql<number>`count(*)`,
    sent: sql<number>`sum(case when ${s.agentRuns.action} in ('send','spam') then 1 else 0 end)`,
  }).from(s.agentRuns);
  const [a] = await db.select({ n: sql<number>`count(*)` }).from(s.applications)
    .where(sql`${s.applications.createdAt} >= ${new Date(Date.now() - 7 * 864e5).toISOString()}`);
  return { ...c, handledAlone: r.runs ? Math.round((100 * r.sent) / r.runs) : 0, runs: r.runs, appsThisWeek: a.n };
}

export async function getConversation(id: number) {
  const [conv] = await db.select().from(s.conversations).where(eq(s.conversations.id, id));
  if (!conv) return null;
  const [contact] = await db.select().from(s.contacts).where(eq(s.contacts.id, conv.contactId));
  const messages = await db.select().from(s.messages).where(eq(s.messages.conversationId, id)).orderBy(s.messages.at);
  const runs = await db.select().from(s.agentRuns).where(eq(s.agentRuns.conversationId, id)).orderBy(desc(s.agentRuns.at));
  const [app] = await db.select().from(s.applications).where(eq(s.applications.conversationId, id));
  const officer = conv.officerId ? (await db.select().from(s.officers).where(eq(s.officers.id, conv.officerId)))[0] : null;
  return { conv, contact, messages, runs, app, officer };
}

export async function getApplications(stage?: string) {
  const rows = await db.select({
    id: s.applications.id, ref: s.applications.ref, product: s.applications.product, amount: s.applications.amount,
    tenure: s.applications.tenureMonths, stage: s.applications.stage, checklist: s.applications.checklist,
    updatedAt: s.applications.updatedAt, conversationId: s.applications.conversationId, name: s.contacts.name, business: s.contacts.businessName,
    zohoDealId: s.applications.zohoDealId, origin: s.contacts.origin,
  }).from(s.applications).innerJoin(s.contacts, eq(s.contacts.id, s.applications.contactId))
    .where(stage ? eq(s.applications.stage, stage as "new") : undefined).orderBy(desc(s.applications.updatedAt));
  return rows.map((r) => {
    const c = JSON.parse(r.checklist) as Record<string, boolean>;
    const total = Object.keys(c).length;
    const done = Object.values(c).filter(Boolean).length;
    return { ...r, done, total };
  });
}

export async function getStageCounts() {
  return db.select({ stage: s.applications.stage, n: sql<number>`count(*)`, amount: sql<number>`sum(${s.applications.amount})` }).from(s.applications).groupBy(s.applications.stage);
}

export async function getSettings() {
  const rows = await db.select().from(s.settings);
  const m = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
  return m as { products: Product[]; checklist: ChecklistItem[]; templates: Record<string, { name: string; text: string }>; thresholds: Record<string, unknown> };
}

export async function getOfficers() {
  return db.select().from(s.officers).orderBy(s.officers.order);
}
