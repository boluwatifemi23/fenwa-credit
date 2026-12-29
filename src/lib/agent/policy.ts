/* The model suggests; this decides. Rules can only make an action stricter, never looser (TRD section 04). */
import { PRODUCTS } from "@/lib/defaults";
import type { AgentResult } from "./types";

const ORDER = { spam: 0, send: 1, approve: 2, escalate: 3 } as const;
type Action = keyof typeof ORDER;
const FRAUD = /\b(otp|pin)\b.*\b(called|asked|someone)\b|\b(called|asked|someone)\b.*\b(otp|pin)\b|scam|fraud/i;
const MONEY_WORDS = /approved|approval|guarantee|₦\s?\d|\d+\s?(k|m|million)\b|\binterest\b|\brate\b|\bdisburs|\bpaid out\b/i;

/** grounded: a general question answered only from knowledge passages that retrieval judged relevant. */
export function decide(r: AgentResult, ctx: { clean: string; hidden: string[]; confidenceMin: number; capReached?: boolean; grounded?: boolean }) {
  const rules: string[] = [];
  let action: Action = r.suggested_action;
  const raise = (a: Action, rule: string) => { rules.push(rule); if (ORDER[a] > ORDER[action]) action = a; };

  if (r.intent === "spam") return { action: "spam" as const, rules: ["spam"], template: null };

  // sensitive data: the reply is always the secure-link template (complaints still go up)
  if (ctx.hidden.length) {
    rules.push("sensitive_data");
    if (r.intent === "complaint" || FRAUD.test(ctx.clean)) { raise("escalate", "complaint"); return { action, rules, template: null }; }
    return { action: "send" as const, rules: [...rules, "template_ok"], template: "secure_link" };
  }
  if (r.intent === "complaint" || FRAUD.test(ctx.clean) || (r.sentiment === "negative" && r.confidence > 0.6 && /\b(report|cbn|police|court)\b/i.test(ctx.clean))) raise("escalate", "complaint");
  if (r.intent === "approval_question" || r.intent === "repayment") raise("approve", "money_topic");

  // any percentage in the draft must be on the rate card
  const rates = new Set(PRODUCTS.map((p) => (p.monthlyRate * 100).toFixed(1)));
  for (const m of r.draft_reply.matchAll(/(\d+(?:\.\d+)?)\s?%/g)) if (!rates.has(Number(m[1]).toFixed(1))) { raise("approve", "rate_mismatch"); break; }

  const template = action === "send" && r.template ? r.template : null;
  const grounded = !!ctx.grounded && r.intent === "other" && !template;
  if (!template && action === "send" && !grounded) raise("approve", r.intent === "other" && r.suggested_action === "send" && !r.sources.length ? "not_grounded" : "not_template");
  // facts copied from an approved document may mention rates and naira; anything else about money needs a person
  if (!r.template && !grounded && MONEY_WORDS.test(r.draft_reply) && !rules.includes("money_topic")) raise("approve", "money_topic");
  if (r.confidence < (grounded ? Math.max(ctx.confidenceMin, 0.8) : ctx.confidenceMin)) raise("approve", "low_confidence");
  if (ctx.capReached) raise("approve", "model_cap");
  if (action === "send" && template) rules.push("template_ok");
  if (action === "send" && !template && grounded) rules.push("grounded_ok");
  return { action, rules: [...new Set(rules)], template: action === "send" ? template : null, grounded: action === "send" && grounded };
}
