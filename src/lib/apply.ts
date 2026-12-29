"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { eq, or } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { PRODUCTS, productBySlug } from "./defaults";
import { naira } from "./format";
import { redact } from "./redact";
import { nextOfficer } from "./assign";
import { processMessage } from "./agent/process";
import { after } from "next/server";
import { drainOutbox, enqueue } from "./crm/sync";

export type ApplyState = { errors?: Record<string, string>; values?: Record<string, string> };

const phoneRe = /^(\+?234|0)[789][01]\d{8}$/;

const Form = z.object({
  name: z.string().trim().min(3, "Please enter your full name").max(80),
  phone: z.string().trim().transform((v) => v.replace(/[\s-]/g, "")).refine((v) => phoneRe.test(v), "Enter a Nigerian mobile number, e.g. 08031234567"),
  email: z.union([z.literal(""), z.string().trim().email("That email doesn't look right")]),
  businessName: z.string().trim().min(2, "Please enter your business name").max(80),
  businessType: z.string().trim().min(2, "Tell us what your business does").max(80),
  product: z.enum(PRODUCTS.map((p) => p.slug) as [string, ...string[]], { message: "Choose a loan" }),
  amount: z.string().transform((v) => Number(v.replace(/[₦,\s]/g, ""))),
  months: z.coerce.number().int(),
  purpose: z.string().trim().min(10, "Tell us in a sentence what the money is for").max(400),
  consent: z.literal("on", { message: "Please tick to continue" }),
});

async function newRef() {
  for (;;) {
    const ref = `FW-${Math.floor(2000 + Math.random() * 7999)}`;
    const [x] = await db.select({ id: s.applications.id }).from(s.applications).where(eq(s.applications.ref, ref));
    if (!x) return ref;
  }
}

export async function submitApplication(_: ApplyState, fd: FormData): Promise<ApplyState> {
  const blank = { name: "", phone: "", email: "", businessName: "", businessType: "", product: "", amount: "", months: "", purpose: "", consent: "" };
  const values: Record<string, string> = { ...blank, ...Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])) };
  if (values.website) redirect("/apply/thanks?ref=FW-0000"); // honeypot: bots get a fake success

  const parsed = Form.safeParse(values);
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  const p = productBySlug(values.product);
  if (p) {
    const amount = Number(values.amount.replace(/[₦,\s]/g, ""));
    if (!values.amount.trim()) errors.amount = "Enter the amount you need";
    else if (!Number.isFinite(amount) || amount < p.min || amount > p.max) errors.amount = `${p.name} is from ${naira(p.min)} to ${naira(p.max)}`;
    if (!p.tenures.includes(Number(values.months))) errors.months = `Choose ${p.tenures.join(", ")} months`;
  }
  if (Object.keys(errors).length || !parsed.success || !p) return { errors, values };

  const d = parsed.data;
  const now = new Date().toISOString();
  const purpose = redact(d.purpose);
  const phone = d.phone.replace(/^\+?234/, "0");

  // join the same person across channels (FR-03)
  const [existing] = await db.select().from(s.contacts)
    .where(d.email ? or(eq(s.contacts.phone, phone), eq(s.contacts.email, d.email.toLowerCase())) : eq(s.contacts.phone, phone))
    .limit(1);
  const contactId = existing?.id ?? (await db.insert(s.contacts).values({
    name: d.name, phone, email: d.email ? d.email.toLowerCase() : null, businessName: d.businessName,
    businessType: d.businessType, origin: "live", createdAt: now,
  }).returning({ id: s.contacts.id }))[0].id;

  const officerId = await nextOfficer();
  const [conv] = await db.insert(s.conversations).values({
    contactId, channel: "web", status: "open", officerId, origin: "live", lastMessageAt: now, createdAt: now,
  }).returning({ id: s.conversations.id });

  const ref = await newRef();
  const body = [
    `Application ${ref} from the website.`,
    `Product: ${p.name}`,
    `Amount: ${naira(d.amount)} over ${d.months} months`,
    `Business: ${d.businessName} (${d.businessType})`,
    `Purpose: ${purpose.text}`,
  ].join("\n");
  const [msg] = await db.insert(s.messages).values({
    conversationId: conv.id, direction: "in", channel: "web", author: "customer", body,
    hasHiddenData: purpose.hidden.length > 0, status: "received", at: now,
  }).returning({ id: s.messages.id });
  const [app] = await db.insert(s.applications).values({
    ref, conversationId: conv.id, contactId, product: p.slug, amount: d.amount, tenureMonths: d.months,
    purpose: purpose.text, checklist: JSON.stringify(Object.fromEntries(p.checklist.map((k) => [k, false]))),
    stage: "new", createdAt: now, updatedAt: now,
  }).returning({ id: s.applications.id });
  // Stage 4: the new application goes to Zoho CRM through Make, after the customer has their answer
  try { await enqueue("application.created", app.id); } catch (e) { console.error("Could not queue the Zoho sync", e); }
  try { await processMessage(msg.id); } catch (e) { console.error("Ada could not read the application", e); }
  after(async () => { try { await drainOutbox(); } catch (e) { console.error("Zoho sync failed", e); } });
  redirect(`/apply/thanks?ref=${ref}&product=${p.slug}`);
}
