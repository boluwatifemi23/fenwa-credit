/* Rule-based fallback for when no model key is set, the daily cap is reached or the model fails.
   It is deliberately simple and shows in the log as "offline rules". */
import type { AgentInput, AgentResult } from "./types";

export type KHit = { id: string; title: string; heading: string; text: string; score: number; relevant: boolean };

const words = (x: string) => new Set(x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2));
/** Offline answer: the 1-2 sentences of the best passage that overlap the question most. */
export function extractive(q: string, h: KHit) {
  const qw = words(q);
  const sents = h.text.match(/[^.!?]+[.!?]/g) ?? [h.text];
  const ranked = sents.map((t, i) => ({ t: t.trim(), i, n: [...words(t)].filter((w) => qw.has(w)).length })).sort((a, b) => b.n - a.n).slice(0, 2).sort((a, b) => a.i - b.i);
  return ranked.map((r) => r.t).join(" ");
}
import { firstName } from "@/lib/format";

const has = (re: RegExp, t: string) => re.test(t);

export const PIDGIN = /\b(abeg|una|wetin|dey|wan|fit|don(?!['’])|na|wey|comot|oga|sef|abi|wahala|ehn|sha)\b/i;

export function extractAmount(t: string): number | undefined {
  const re = /(?:₦|ngn\s?|n(?=\d))?\s?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s?(k|m|million|naira)?\b/gi;
  let best: number | undefined;
  for (const m of t.matchAll(re)) {
    const raw = Number(m[1].replace(/,/g, ""));
    const unit = (m[2] ?? "").toLowerCase();
    const after = t.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 8).toLowerCase();
    if (/^\s*(months?|%|weeks?|days?|years?)/.test(after)) continue;
    const v = unit === "k" ? raw * 1e3 : unit === "m" || unit === "million" ? raw * 1e6 : raw;
    if (v >= 10_000 && v <= 50_000_000) best = Math.max(best ?? 0, v);
  }
  return best;
}

export function docsMentioned(t: string) {
  const out: AgentResult["documents_mentioned"] = [];
  if (/\b(id|id card|nin|licen[cs]e|passport|voter)/i.test(t)) out.push("id");
  if (/statement/i.test(t)) out.push("statement");
  if (/\b(photo|picture|pic|shop photo|stall)\b/i.test(t)) out.push("business_proof");
  if (/utility|nepa|light bill|electricity bill/i.test(t)) out.push("utility");
  if (/\bcac\b/i.test(t)) out.push("cac");
  if (/guarantor/i.test(t)) out.push("guarantor");
  return out;
}

export function offlineAnalyze(i: AgentInput, clean: string, hits: KHit[] = []): AgentResult {
  const t = clean;
  const words = t.trim().split(/\s+/).filter(Boolean).length;
  const language: "en" | "pcm" = PIDGIN.test(t) ? "pcm" : "en";
  const first = firstName(i.customerName ?? "there");
  const amount = extractAmount(t);
  const tenure = Number(t.match(/(\d{1,2})\s*months?/i)?.[1]) || undefined;
  let intent: AgentResult["intent"] = "other";
  let confidence = 0.88;
  let template: AgentResult["template"] = null;
  let draft = "";
  const top = hits[0]?.relevant ? hits[0] : undefined;
  let sources: string[] = [];
  const question = /\?\s*$/.test(t) || /^(can|do|does|is|are|will|what|how|who|when|why|una|i wan|abeg)\b/i.test(t);
  const otp = has(/\b(otp|pin)\b/i, t) && has(/(called|call|someone|asked|ask)/i, t);

  if (has(/backlinks?|\bseo\b|rank #?1|crypto|giveaway|you have won|won \$|click the link|reply yes|website design/i, t)) {
    intent = "spam"; confidence = 0.95;
  } else if (otp || has(/scam|fraud|twice|unacceptable|report (you|una)|\bcbn\b|nobody (dey|has|is|was)|third time|poor service|\brude\b|useless|thief|thieves/i, t)) {
    intent = "complaint"; confidence = 0.92;
    draft = `Hi ${first}, I'm sorry about this. I've passed your message to our customer care manager, who will contact you today.` + (otp ? " Fenwa will never ask for your OTP or PIN. Please don't share it with anyone." : "");
  } else if (has(/^application fw-\d+ from the website/i, t)) {
    intent = "new_enquiry"; confidence = 0.99; template = "ack_new";
  } else if (has(/repay|balance|pay (half|off|am|back|early)|payment|\bdue\b|instal?ments?|deduct/i, t)) {
    intent = "repayment"; confidence = 0.9;
    draft = `Hi ${first}, thank you for letting us know. A loan officer will look at your repayment and get back to you today.`;
    if (top && /^(repayment|late-payment|pricing)#/.test(top.id)) { draft = `Hi ${first}, thanks for asking. ${extractive(t, top)} A loan officer will confirm the details for your loan.`; sources = [top.id]; }
  } else if (has(/approv|interest|\brate\b|how much (exactly )?(will|would) you give|money (enter|come)|when will (the|my) money|(my|the|your) offer|offer letter/i, t)
    && (!top || !!amount || /\b(my|me|mine|i applied|i get|i take|reduce|for me)\b/i.test(t))) {
    intent = "approval_question"; confidence = 0.9;
    draft = `Hi ${first}, thanks for checking in. A loan officer is reviewing your application and will confirm the details with you shortly.`;
  } else if (has(/attach|upload|(i|i've|i have) (don |just )?sen[dt]|don send|here is (the|my) (photo|picture|statement|id|bill|form|utility)|see my .*(form|statement)/i, t)) {
    intent = "documents_sent"; confidence = 0.92; template = "docs_received";
  } else if (has(/what (documents|papers)|do i need to apply|wetin (una|i) need|what do (you|una) need/i, t)) {
    intent = "other"; template = "faq_documents";
  } else if (has(/how long|e dey take|how fast|how soon/i, t)) {
    intent = "other"; template = "faq_timing";
  } else if (has(/what loans|loans? do you (offer|have)|which loan|how much can i (get|borrow)/i, t)) {
    intent = "other"; template = "faq_products";
  } else if (top && question && !amount && !/\b(fw-\d+)\b/i.test(t)) {
    intent = "other"; confidence = 0.85; sources = [top.id];
    draft = `Hi ${first}, good question. ${extractive(t, top)}`;
  } else if (has(/loan|borrow|collect|apply|need money|working capital|qualify|trader boost|shop restock|business grow/i, t) || (amount && has(/\b(want|need|wan)\b/i, t))) {
    intent = "new_enquiry"; confidence = 0.9; template = "ack_new";
  } else {
    confidence = words <= 2 ? 0.35 : 0.5;
    draft = `Hi ${first}, how can we help today? Are you asking about a new loan, an application you've made, or a repayment?`;
  }
  if (words <= 2 && intent !== "spam") confidence = Math.min(confidence, 0.4);

  const product_guess: AgentResult["product_guess"] =
    has(/\bcac\b|registered|company|ltd|oven|machine|equipment/i, t) ? "business-grow"
      : has(/shop|pharmacy|salon|supermarket|store|provisions/i, t) ? "shop-restock"
        : has(/market|trader|stall|sell|pepper|fabric/i, t) ? "trader-boost" : null;

  const readiness = intent === "new_enquiry" ? (amount ? 30 : 15) + (tenure ? 5 : 0) : intent === "documents_sent" ? 55 : 0;
  return {
    intent, language, confidence,
    sentiment: intent === "complaint" ? "negative" : has(/good (morning|afternoon|evening)|thank|please|pls|abeg/i, t) ? "positive" : "neutral",
    fields: { ...(i.customerName ? { name: i.customerName } : {}), ...(amount ? { amount_ngn: amount } : {}), ...(tenure ? { tenure_months: tenure } : {}) },
    documents_mentioned: intent === "documents_sent" ? docsMentioned(t) : [],
    product_guess,
    readiness: { score: readiness, reason: intent === "new_enquiry" ? (amount ? "Amount stated; no documents yet." : "Interested; amount not stated yet.") : intent === "documents_sent" ? "Documents are coming in." : "Not an application message." },
    template, draft_reply: draft, sources,
    suggested_action: intent === "complaint" ? "escalate" : template || (intent === "other" && sources.length) ? "send" : "approve",
  };
}
