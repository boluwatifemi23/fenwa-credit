export const INTENTS: Record<string, { label: string; tone: string }> = {
  new_enquiry: { label: "New enquiry", tone: "bg-navy-50 text-navy-800 ring-navy-200" },
  application_update: { label: "Application update", tone: "bg-sky-50 text-sky-800 ring-sky-200" },
  documents_sent: { label: "Documents sent", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  repayment: { label: "Repayment", tone: "bg-marigold-50 text-marigold-900 ring-marigold-200" },
  approval_question: { label: "Approval question", tone: "bg-marigold-50 text-marigold-900 ring-marigold-200" },
  complaint: { label: "Complaint", tone: "bg-red-50 text-red-800 ring-red-200" },
  spam: { label: "Spam", tone: "bg-zinc-100 text-zinc-600 ring-zinc-200" },
  other: { label: "Other", tone: "bg-zinc-100 text-zinc-700 ring-zinc-200" },
};

export const ACTIONS: Record<string, { label: string; tone: string; dot: string }> = {
  send: { label: "Sent by Ada", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  approve: { label: "Needs officer", tone: "bg-marigold-100 text-marigold-900 ring-marigold-300", dot: "bg-marigold-500" },
  escalate: { label: "Escalated", tone: "bg-red-50 text-red-800 ring-red-200", dot: "bg-red-500" },
  spam: { label: "Spam", tone: "bg-zinc-100 text-zinc-600 ring-zinc-200", dot: "bg-zinc-400" },
};

export const CHANNELS = { web: "Website", whatsapp: "WhatsApp", email: "Email" } as const;

export const STAGES: Record<string, string> = {
  new: "New enquiry", docs: "Documents pending", review: "Under review", offer: "Offer sent", disbursed: "Disbursed", declined: "Declined or withdrawn",
};

export const RULES: Record<string, string> = {
  money_topic: "Money topic: needs a person",
  rate_mismatch: "Rate not on the rate card",
  sensitive_data: "Sensitive data hidden; secure link sent",
  complaint: "Complaint or risk: escalated",
  low_confidence: "Low confidence: a person checks",
  not_template: "Draft not from a template: a person checks",
  template_ok: "Approved template: safe to send",
  spam: "Spam: no reply",
  model_cap: "Daily model limit reached: a person checks",
  grounded_ok: "Answered from an approved document: safe to send",
  not_grounded: "Answer not found in our documents: a person checks",
};
