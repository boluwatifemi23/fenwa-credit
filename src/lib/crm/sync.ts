import { and, asc, eq, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { productBySlug } from "@/lib/defaults";
import { STAGES } from "@/lib/labels";

/* Stage 4: Fenwa → Make → Zoho CRM.
   The app never talks to Zoho directly. It posts one JSON event to a Make webhook; the Make scenario
   creates or updates the Zoho Contact and Deal and answers with their IDs. Events wait in the outbox
   and are retried with backoff, so a slow or broken Make/Zoho never blocks a customer. */

type Stage = keyof typeof STAGES;

/** Fenwa stage → Zoho's default Deal stage. Override with ZOHO_STAGE_MAP if you rename stages in Zoho. */
export const DEFAULT_STAGE_MAP: Record<string, string> = {
  new: "Qualification",
  docs: "Needs Analysis",
  review: "Negotiation/Review",
  offer: "Proposal/Price Quote",
  disbursed: "Closed Won",
  declined: "Closed Lost",
};

export function stageMap(): Record<string, string> {
  try {
    const custom = process.env.ZOHO_STAGE_MAP ? (JSON.parse(process.env.ZOHO_STAGE_MAP) as Record<string, string>) : {};
    return { ...DEFAULT_STAGE_MAP, ...custom };
  } catch {
    return DEFAULT_STAGE_MAP;
  }
}

export function makeConfig() {
  const url = process.env.MAKE_WEBHOOK_URL?.trim() || "";
  const secret = process.env.MAKE_SHARED_SECRET?.trim() || "";
  const validUrl = /^https:\/\/hook\.[a-z0-9.-]+\.make\.com\/\S+$/.test(url) || (process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url));
  return { url, secret, connected: Boolean(validUrl && secret.length >= 16), urlLooksWrong: Boolean(url && !validUrl), secretTooShort: Boolean(secret && secret.length < 16) };
}

export function zohoDealLink(id: string | null | undefined) {
  const base = process.env.ZOHO_DEAL_URL?.trim();
  return id && base && /^https:\/\/crm\.zoho\.[a-z.]+\//.test(base) ? `${base.replace(/\/?$/, "/")}${encodeURIComponent(id)}` : null;
}

const MAX_ATTEMPTS = 5;
const backoffMs = (attempt: number) => Math.min(60, 2 ** attempt) * 60_000; // 2, 4, 8, 16, 32 minutes

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? { firstName: parts.slice(0, -1).join(" "), lastName: parts.at(-1)! } : { firstName: "", lastName: parts[0] };
}

/** The JSON Make receives. Every event has every field, so Make learns one data structure for both routes. */
async function buildPayload(event: "application.created" | "application.stage", applicationId: number) {
  const [row] = await db.select({ app: s.applications, contact: s.contacts }).from(s.applications)
    .innerJoin(s.contacts, eq(s.contacts.id, s.applications.contactId)).where(eq(s.applications.id, applicationId));
  if (!row) return null;
  const { app, contact } = row;
  const p = productBySlug(app.product);
  const closing = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  return {
    event,
    ref: app.ref,
    stageKey: app.stage,
    stage: stageMap()[app.stage] ?? DEFAULT_STAGE_MAP.new,
    stageLabel: STAGES[app.stage as Stage],
    dealId: app.zohoDealId ?? "",
    contact: {
      ...splitName(contact.name),
      phone: contact.phone ?? "",
      email: contact.email ?? "",
      business: contact.businessName ?? "",
      businessType: contact.businessType ?? "",
    },
    deal: {
      name: `${app.ref} · ${contact.businessName ?? contact.name}`,
      amount: app.amount,
      closingDate: closing,
      product: p?.name ?? app.product,
      tenureMonths: app.tenureMonths,
      description: `${p?.name ?? app.product}, ${app.tenureMonths} months. Purpose: ${app.purpose}. Applied on the Fenwa website (demo).`,
    },
    sentAt: new Date().toISOString(),
  };
}

/** Only live applications (from the website) go to Zoho. Seed/demo data stays out of the CRM. */
async function isLive(applicationId: number) {
  const [r] = await db.select({ origin: s.contacts.origin }).from(s.applications)
    .innerJoin(s.contacts, eq(s.contacts.id, s.applications.contactId)).where(eq(s.applications.id, applicationId));
  return r?.origin === "live";
}

export async function enqueue(event: "application.created" | "application.stage", applicationId: number) {
  if (!(await isLive(applicationId))) return { queued: false, reason: "demo data is not synced" };
  if (!makeConfig().connected) {
    await log({ status: "skipped", summary: `${event === "application.created" ? "Create contact + deal" : "Stage update"} not sent: Make is not connected`, refId: await refOf(applicationId) });
    return { queued: false, reason: "Make not connected" };
  }
  const now = new Date().toISOString();
  await db.insert(s.outbox).values({ event, applicationId, payload: "{}", status: "pending", attempts: 0, nextAt: now, createdAt: now });
  return { queued: true };
}

async function refOf(applicationId: number) {
  const [a] = await db.select({ ref: s.applications.ref }).from(s.applications).where(eq(s.applications.id, applicationId));
  return a?.ref ?? null;
}

async function log(x: { status: "ok" | "failed" | "skipped"; summary: string; refId?: string | null; ms?: number; error?: string }) {
  await db.insert(s.integrationLog).values({
    service: "make", direction: "out", status: x.status, ms: x.ms ?? 0, refId: x.refId ?? null, summary: x.summary,
    error: x.error ? x.error.slice(0, 300) : null, at: new Date().toISOString(),
  });
}

type MakeReply = { contactId?: string; dealId?: string };

async function post(payload: object, secret: string, url: string) {
  const t = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, secret }),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const text = await res.text();
  let json: MakeReply | null = null;
  try { json = JSON.parse(text) as MakeReply; } catch { /* Make answers plain "Accepted" when the scenario has no Webhook response */ }
  return { ok: res.ok, status: res.status, text: text.slice(0, 200), json, ms: Date.now() - t };
}

const clean = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{4,40}$/.test(v) ? v : null);

/** Send what is due. Events for one application go in order; a stage change waits until its deal exists. */
export async function drainOutbox(limit = 10) {
  const cfg = makeConfig();
  if (!cfg.connected) return { sent: 0, failed: 0, waiting: 0 };
  const due = await db.select().from(s.outbox)
    .where(and(eq(s.outbox.status, "pending"), lte(s.outbox.nextAt, new Date().toISOString())))
    .orderBy(asc(s.outbox.id)).limit(limit);
  let sent = 0, failed = 0, waiting = 0;
  const blocked = new Set<number>();

  for (const job of due) {
    if (blocked.has(job.applicationId)) { waiting++; continue; }
    // claim the job so two requests don't send it twice
    const claim = await db.update(s.outbox).set({ nextAt: new Date(Date.now() + 5 * 60_000).toISOString() })
      .where(and(eq(s.outbox.id, job.id), eq(s.outbox.nextAt, job.nextAt), eq(s.outbox.status, "pending"))).returning({ id: s.outbox.id });
    if (!claim.length) continue;

    const payload = await buildPayload(job.event, job.applicationId);
    if (!payload) {
      await db.update(s.outbox).set({ status: "failed", lastError: "Application no longer exists" }).where(eq(s.outbox.id, job.id));
      continue;
    }
    if (job.event === "application.stage" && !payload.dealId) {
      // the create hasn't come back yet: wait for it (or send the create first if it was never queued)
      const earlier = await db.select({ id: s.outbox.id, status: s.outbox.status }).from(s.outbox)
        .where(and(eq(s.outbox.applicationId, job.applicationId), eq(s.outbox.event, "application.created")));
      if (!earlier.some((e) => e.status !== "failed")) {
        await db.insert(s.outbox).values({ event: "application.created", applicationId: job.applicationId, payload: "{}", status: "pending", attempts: 0, nextAt: new Date().toISOString(), createdAt: new Date().toISOString() });
      }
      await db.update(s.outbox).set({ nextAt: new Date(Date.now() + 60_000).toISOString() }).where(eq(s.outbox.id, job.id));
      blocked.add(job.applicationId);
      waiting++;
      continue;
    }

    const attempt = job.attempts + 1;
    try {
      const r = await post(payload, cfg.secret, cfg.url);
      if (!r.ok) throw new Error(`Make answered ${r.status}: ${r.text}`);
      const contactId = clean(r.json?.contactId);
      const dealId = clean(r.json?.dealId);
      if (job.event === "application.created") {
        if (dealId) await db.update(s.applications).set({ zohoDealId: dealId }).where(eq(s.applications.id, job.applicationId));
        if (contactId) {
          const [a] = await db.select({ contactId: s.applications.contactId }).from(s.applications).where(eq(s.applications.id, job.applicationId));
          if (a) await db.update(s.contacts).set({ zohoContactId: contactId }).where(eq(s.contacts.id, a.contactId));
        }
      }
      const noIds = job.event === "application.created" && !dealId;
      await db.update(s.outbox).set({ status: "sent", attempts: attempt, sentAt: new Date().toISOString(), lastError: noIds ? "Make accepted it but sent back no Zoho IDs (check the Webhook response module)" : null, payload: JSON.stringify(payload) })
        .where(eq(s.outbox.id, job.id));
      await log({
        status: "ok", ms: r.ms, refId: payload.ref,
        summary: job.event === "application.created"
          ? (dealId ? `Zoho contact ${contactId ?? "?"} and deal ${dealId} created` : "Sent to Make; no Zoho IDs came back")
          : `Zoho deal ${payload.dealId} moved to “${payload.stage}”`,
      });
      sent++;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      const final = attempt >= MAX_ATTEMPTS;
      await db.update(s.outbox).set({
        status: final ? "failed" : "pending", attempts: attempt, lastError: msg.slice(0, 300),
        nextAt: new Date(Date.now() + backoffMs(attempt)).toISOString(), payload: JSON.stringify(payload),
      }).where(eq(s.outbox.id, job.id));
      await log({ status: "failed", refId: payload.ref, summary: `${job.event === "application.created" ? "Create contact + deal" : "Stage update"} failed (try ${attempt} of ${MAX_ATTEMPTS})${final ? "; stopped retrying" : "; will retry on its own"}`, error: msg });
      blocked.add(job.applicationId);
      failed++;
    }
  }
  return { sent, failed, waiting };
}

/** "Retry" on the Integrations page: failed jobs go back in the queue and everything due now is sent. */
export async function retryAll() {
  await db.update(s.outbox).set({ status: "pending", attempts: 0, nextAt: new Date().toISOString() }).where(eq(s.outbox.status, "failed"));
  await db.update(s.outbox).set({ nextAt: new Date().toISOString() }).where(eq(s.outbox.status, "pending"));
  return drainOutbox(25);
}

/** A sample event so Make can learn the data structure while you set up the scenario. Not saved anywhere. */
export async function sendTestEvent() {
  const cfg = makeConfig();
  if (!cfg.connected) return { ok: false, message: "Add MAKE_WEBHOOK_URL and MAKE_SHARED_SECRET first." };
  const sample = {
    event: "application.created", ref: "FW-TEST", stageKey: "new", stage: stageMap().new, stageLabel: STAGES.new, dealId: "",
    contact: { firstName: "Test", lastName: "Customer", phone: "08030000000", email: "test@example.com", business: "Test Stores", businessType: "Provisions shop" },
    deal: { name: "FW-TEST · Test Stores", amount: 500000, closingDate: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), product: "Trader Boost", tenureMonths: 3, description: "Test event from the Fenwa console. Safe to delete." },
    sentAt: new Date().toISOString(),
  };
  try {
    const r = await post(sample, cfg.secret, cfg.url);
    await log({ status: r.ok ? "ok" : "failed", ms: r.ms, refId: "FW-TEST", summary: r.ok ? `Test event sent${r.json?.dealId ? `; Zoho deal ${clean(r.json.dealId)} created` : ""}` : "Test event failed", error: r.ok ? undefined : `${r.status}: ${r.text}` });
    if (!r.ok) return { ok: false, message: `Make answered ${r.status}. Is the scenario switched on, or listening ("Run once")?` };
    return { ok: true, message: r.json?.dealId ? `Done: Zoho deal ${clean(r.json.dealId)} was created. Delete “FW-TEST” in Zoho when you like.` : "Make received it. If you're setting up, Make now knows the data structure." };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await log({ status: "failed", refId: "FW-TEST", summary: "Test event failed", error: msg });
    return { ok: false, message: `Couldn't reach Make: ${msg}` };
  }
}

export async function getIntegrationData() {
  const logRows = await db.select().from(s.integrationLog).where(inArray(s.integrationLog.service, ["make", "zoho"]))
    .orderBy(asc(s.integrationLog.id));
  const queue = await db.select({ job: s.outbox, ref: s.applications.ref }).from(s.outbox)
    .leftJoin(s.applications, eq(s.applications.id, s.outbox.applicationId)).where(inArray(s.outbox.status, ["pending", "failed"])).orderBy(asc(s.outbox.id));
  const [c] = await db.select({ n: sql<number>`count(*)` }).from(s.applications).where(isNotNull(s.applications.zohoDealId));
  const lastOk = logRows.filter((r) => r.status === "ok").at(-1)?.at ?? null;
  return { log: logRows.reverse().slice(0, 100), queue, synced: c.n, lastOk };
}
