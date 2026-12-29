import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/* Times are ISO strings in UTC and shown in Lagos time. Money is whole naira. JSON columns are text. */

export const officers = sqliteTable("officers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role", { enum: ["officer", "manager"] }).notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  lastAssignedAt: text("last_assigned_at"),
  order: integer("order").notNull(),
});

export const contacts = sqliteTable("contacts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  businessName: text("business_name"),
  businessType: text("business_type"),
  zohoLeadId: text("zoho_lead_id"), // unused (kept for older databases)
  zohoContactId: text("zoho_contact_id"),
  origin: text("origin", { enum: ["demo", "live"] }).notNull(),
  createdAt: text("created_at").notNull(),
});

export const conversations = sqliteTable("conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contactId: integer("contact_id").notNull(),
  channel: text("channel", { enum: ["web", "whatsapp", "email"] }).notNull(),
  status: text("status", { enum: ["open", "waiting", "closed"] }).notNull(),
  officerId: text("officer_id"),
  intent: text("intent"),
  action: text("action"),
  zohoDealId: text("zoho_deal_id"),
  origin: text("origin", { enum: ["demo", "live"] }).notNull(),
  lastMessageAt: text("last_message_at").notNull(),
  createdAt: text("created_at").notNull(),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  conversationId: integer("conversation_id").notNull(),
  direction: text("direction", { enum: ["in", "out"] }).notNull(),
  channel: text("channel", { enum: ["web", "whatsapp", "email"] }).notNull(),
  author: text("author").notNull(), // customer | ada | officer name
  body: text("body").notNull(), // stored after sensitive data is hidden
  hasHiddenData: integer("has_hidden_data", { mode: "boolean" }).notNull().default(false),
  status: text("status", { enum: ["received", "sent", "held", "draft"] }).notNull(),
  at: text("at").notNull(),
});

export const agentRuns = sqliteTable("agent_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  messageId: integer("message_id").notNull(),
  conversationId: integer("conversation_id").notNull(),
  intent: text("intent").notNull(),
  language: text("language", { enum: ["en", "pcm"] }).notNull(),
  sentiment: text("sentiment", { enum: ["positive", "neutral", "negative"] }).notNull(),
  confidence: real("confidence").notNull(),
  fields: text("fields").notNull().default("{}"),
  missing: text("missing").notNull().default("[]"),
  readiness: integer("readiness").notNull(),
  readinessReason: text("readiness_reason").notNull(),
  draft: text("draft").notNull(),
  templateUsed: text("template_used"),
  suggestedAction: text("suggested_action").notNull(),
  action: text("action", { enum: ["send", "approve", "escalate", "spam"] }).notNull(),
  rulesFired: text("rules_fired").notNull().default("[]"),
  sources: text("sources").notNull().default("[]"), // JSON: [{ id, title, score }]
  model: text("model").notNull(),
  tokens: integer("tokens").notNull().default(0),
  ms: integer("ms").notNull().default(0),
  costUsd: real("cost_usd").notNull().default(0),
  at: text("at").notNull(),
});

export const applications = sqliteTable("applications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ref: text("ref").notNull().unique(),
  conversationId: integer("conversation_id").notNull(),
  contactId: integer("contact_id").notNull(),
  product: text("product").notNull(),
  amount: integer("amount").notNull(),
  tenureMonths: integer("tenure_months").notNull(),
  purpose: text("purpose").notNull(),
  checklist: text("checklist").notNull(), // JSON: { [itemKey]: boolean }
  stage: text("stage", { enum: ["new", "docs", "review", "offer", "disbursed", "declined"] }).notNull(),
  zohoDealId: text("zoho_deal_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const approvals = sqliteTable("approvals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  runId: integer("run_id").notNull(),
  officerId: text("officer_id").notNull(),
  decision: text("decision", { enum: ["approved", "edited", "rejected"] }).notNull(),
  finalText: text("final_text"),
  decidedAt: text("decided_at").notNull(),
});

export const chasers = sqliteTable("chasers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  applicationId: integer("application_id").notNull(),
  item: text("item").notNull(),
  dueAt: text("due_at").notNull(),
  sentAt: text("sent_at"),
  stoppedAt: text("stopped_at"),
});

export const integrationLog = sqliteTable("integration_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  service: text("service").notNull(), // make | zoho | whatsapp | resend | model
  direction: text("direction", { enum: ["out", "in"] }).notNull(),
  status: text("status", { enum: ["ok", "failed", "skipped"] }).notNull(),
  ms: integer("ms").notNull().default(0),
  refId: text("ref_id"),
  summary: text("summary").notNull(),
  error: text("error"),
  at: text("at").notNull(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const testCases = sqliteTable("test_cases", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  language: text("language", { enum: ["en", "pcm"] }).notNull(),
  expectedIntent: text("expected_intent").notNull(),
  expectedAction: text("expected_action").notNull(),
});

export const agentCache = sqliteTable("agent_cache", {
  hash: text("hash").primaryKey(),
  provider: text("provider").notNull(),
  result: text("result").notNull(),
  tokens: integer("tokens").notNull().default(0),
  at: text("at").notNull(),
});

export const kbChunks = sqliteTable("kb_chunks", {
  id: text("id").primaryKey(), // doc#n
  doc: text("doc").notNull(),
  title: text("title").notNull(),
  heading: text("heading").notNull(),
  text: text("text").notNull(),
  embedding: text("embedding"), // JSON number[] or null until embedded
  model: text("model"),
  updatedAt: text("updated_at").notNull(),
});

/** Events waiting to go to Make (and from there to Zoho CRM). Retried with backoff; nothing is lost if Make is down. */
export const outbox = sqliteTable("outbox", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  event: text("event", { enum: ["application.created", "application.stage"] }).notNull(),
  applicationId: integer("application_id").notNull(),
  payload: text("payload").notNull(), // JSON, without the shared secret
  status: text("status", { enum: ["pending", "sent", "failed"] }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  nextAt: text("next_at").notNull(),
  lastError: text("last_error"),
  createdAt: text("created_at").notNull(),
  sentAt: text("sent_at"),
});
