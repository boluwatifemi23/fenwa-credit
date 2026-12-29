"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { STAGES } from "./labels";
import { drainOutbox, enqueue, retryAll, sendTestEvent } from "./crm/sync";

const hits = new Map<string, number[]>();
async function limited(max: number) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > max;
}

/** An officer moves an application to another stage; live applications follow in Zoho CRM. */
export async function moveStage(applicationId: number, stage: string) {
  if (!(stage in STAGES)) return { error: "Unknown stage" };
  if (await limited(20)) return { error: "Too many changes in a minute. Please wait a moment." };
  const [app] = await db.select().from(s.applications).where(eq(s.applications.id, applicationId));
  if (!app) return { error: "Application not found" };
  if (app.stage === stage) return { ok: true, message: "Already at that stage." };
  await db.update(s.applications).set({ stage: stage as "new", updatedAt: new Date().toISOString() }).where(eq(s.applications.id, applicationId));
  const q = await enqueue("application.stage", applicationId);
  after(async () => { try { await drainOutbox(); } catch (e) { console.error("Zoho sync failed", e); } });
  revalidatePath(`/console/c/${app.conversationId}`);
  revalidatePath("/console/applications");
  return { ok: true, message: q.queued ? `Moved to ${STAGES[stage]}. Zoho will follow in a few seconds.` : `Moved to ${STAGES[stage]}. Not sent to Zoho: ${q.reason}.` };
}

export async function retryQueue() {
  if (await limited(6)) return { message: "Please wait a moment before trying again." };
  const r = await retryAll();
  revalidatePath("/console/integrations");
  return { message: `Sent ${r.sent}, failed ${r.failed}${r.waiting ? `, ${r.waiting} waiting for an earlier step` : ""}.` };
}

export async function sendTest() {
  if (await limited(3)) return { ok: false, message: "Please wait a moment before sending another test." };
  const r = await sendTestEvent();
  revalidatePath("/console/integrations");
  return r;
}
