import { z } from "zod";

export const INTENT_LIST = ["new_enquiry", "application_update", "documents_sent", "repayment", "approval_question", "complaint", "spam", "other"] as const;
export const TEMPLATE_KEYS = ["ack_new", "docs_request", "docs_received", "secure_link", "faq_documents", "faq_timing", "faq_products"] as const;
export const DOC_KEYS = ["id", "statement", "business_proof", "utility", "cac", "guarantor"] as const;

/** What the model must return. Checked with Zod before anything is saved (TRD section 03). */
export const AgentResult = z.object({
  intent: z.enum(INTENT_LIST),
  language: z.enum(["en", "pcm"]),
  sentiment: z.enum(["positive", "neutral", "negative"]),
  confidence: z.number().min(0).max(1),
  fields: z.object({
    name: z.string().optional(),
    business_type: z.string().optional(),
    amount_ngn: z.number().optional(),
    tenure_months: z.number().optional(),
    purpose: z.string().optional(),
  }).partial().default({}),
  documents_mentioned: z.array(z.enum(DOC_KEYS)).default([]),
  product_guess: z.enum(["trader-boost", "shop-restock", "business-grow"]).nullable().default(null),
  readiness: z.object({ score: z.number().min(0).max(100), reason: z.string() }),
  template: z.enum(TEMPLATE_KEYS).nullable(),
  draft_reply: z.string(),
  sources: z.array(z.string()).default([]),
  suggested_action: z.enum(["send", "approve", "escalate"]),
});
export type AgentResult = z.infer<typeof AgentResult>;

export type AgentInput = {
  text: string; // raw latest message
  channel: "web" | "whatsapp" | "email";
  customerName?: string;
  history?: { direction: "in" | "out"; body: string }[];
  app?: { ref: string; product: string; amount: number; tenureMonths: number; checklist: Record<string, boolean> } | null;
};

export type Decision = {
  input: { clean: string; hidden: string[] };
  result: AgentResult;
  action: "send" | "approve" | "escalate" | "spam";
  rules: string[];
  reply: string; // the final text: rendered template when sent, else the held draft
  missing: string[];
  readiness: number;
  knowledge: { method: string; model: string; hits: { id: string; title: string; heading: string; score: number; relevant: boolean; used: boolean }[] };
  meta: { provider: string; model: string; tokens: number; ms: number; cached: boolean; costUsd: number; fallbackReason?: string };
};
