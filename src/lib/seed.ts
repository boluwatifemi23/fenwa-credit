import { db, schema as s } from "@/db";
import { SEED } from "./seed-data";
import { CHECKLIST, OFFICERS, PRODUCTS, TEMPLATES, THRESHOLDS, productBySlug } from "./defaults";

/** Wipes demo data and refills it. Live data (origin = "live") is removed too: this is a demo. */
export async function seedDemo() {
  for (const t of [s.outbox, s.messages, s.agentRuns, s.applications, s.approvals, s.chasers, s.integrationLog, s.conversations, s.contacts, s.officers, s.settings]) {
    await db.delete(t);
  }
  await db.insert(s.settings).values([
    { key: "products", value: JSON.stringify(PRODUCTS) },
    { key: "checklist", value: JSON.stringify(CHECKLIST) },
    { key: "templates", value: JSON.stringify(TEMPLATES) },
    { key: "thresholds", value: JSON.stringify(THRESHOLDS) },
  ]);
  await db.insert(s.officers).values(OFFICERS.map((o, i) => ({ ...o, active: true, order: i })));

  const now = Date.now();
  let apps = 0;
  for (const [i, c] of SEED.entries()) {
    const start = now - c.startHoursAgo * 3600_000;
    const iso = (mins: number) => new Date(start + mins * 60_000).toISOString();
    const [contact] = await db.insert(s.contacts).values({
      name: c.name, phone: c.phone ?? null, email: c.email ?? null, businessName: c.business ?? null,
      businessType: c.businessType ?? null, origin: "demo", createdAt: iso(0),
    }).returning({ id: s.contacts.id });
    const last = Math.max(...c.messages.map((m) => m[3]));
    const [conv] = await db.insert(s.conversations).values({
      contactId: contact.id, channel: c.channel, status: c.status, officerId: c.officer,
      intent: c.run.intent, action: c.run.action, origin: "demo", lastMessageAt: iso(last), createdAt: iso(0),
    }).returning({ id: s.conversations.id });

    let lastInId = 0;
    let lastInAt = 0;
    for (const [dir, author, body, mins, status] of c.messages) {
      const [m] = await db.insert(s.messages).values({
        conversationId: conv.id, direction: dir, channel: c.channel, author, body,
        hasHiddenData: body.includes("[hidden"), status: status ?? (dir === "in" ? "received" : "sent"), at: iso(mins),
      }).returning({ id: s.messages.id });
      if (dir === "in") { lastInId = m.id; lastInAt = mins; }
    }
    // a held draft waits for the officer
    if (c.run.action === "approve" || c.run.action === "escalate") {
      await db.insert(s.messages).values({
        conversationId: conv.id, direction: "out", channel: c.channel, author: "ada", body: c.run.draft,
        hasHiddenData: false, status: "held", at: iso(lastInAt + 0.1),
      });
    }
    const r = c.run;
    await db.insert(s.agentRuns).values({
      messageId: lastInId, conversationId: conv.id, intent: r.intent, language: r.language, sentiment: r.sentiment,
      confidence: r.confidence, fields: JSON.stringify(r.fields), missing: JSON.stringify(r.missing), readiness: r.readiness,
      readinessReason: r.reason, draft: r.draft, templateUsed: r.template, suggestedAction: r.suggested, action: r.action,
      rulesFired: JSON.stringify(r.rules), model: "sample (seed data)", tokens: 900 + ((i * 137) % 600), ms: 1100 + ((i * 271) % 1400),
      costUsd: 0, at: iso(lastInAt + 0.08),
    });

    if (c.app) {
      const p = productBySlug(c.app.product)!;
      const checklist = Object.fromEntries(p.checklist.map((k) => [k, c.app!.received.includes(k)]));
      await db.insert(s.applications).values({
        ref: `FW-${1001 + i}`, conversationId: conv.id, contactId: contact.id, product: p.slug, amount: c.app.amount,
        tenureMonths: c.app.tenure, purpose: c.app.purpose, checklist: JSON.stringify(checklist), stage: c.app.stage,
        createdAt: iso(0), updatedAt: iso(last),
      });
      apps++;
    }
  }
  return { conversations: SEED.length, applications: apps };
}
