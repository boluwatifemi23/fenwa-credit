/* Business settings. Stored in the settings table so they can be edited later without code (BR-25). */

export type ChecklistItem = { key: string; label: string; how: string };
export type Product = {
  slug: string; name: string; tagline: string; who: string;
  min: number; max: number; tenures: number[]; monthlyRate: number; feeRate: number;
  checklist: string[]; color: "navy" | "marigold" | "sky";
};

export const CHECKLIST: ChecklistItem[] = [
  { key: "id", label: "Valid ID", how: "NIN slip, driver's licence, voter's card or passport" },
  { key: "statement", label: "6-month bank statement", how: "PDF from your bank app or internet banking" },
  { key: "business_proof", label: "Proof of business", how: "Photo of your shop or stall with you in it" },
  { key: "utility", label: "Utility bill", how: "Any bill from the last 3 months with your address" },
  { key: "cac", label: "CAC certificate", how: "Business name or company registration" },
  { key: "guarantor", label: "Guarantor form", how: "Signed by someone with a steady income" },
  { key: "bvn", label: "BVN check (secure form)", how: "Done on our secure page. Never send your BVN in chat" },
];

export const PRODUCTS: Product[] = [
  {
    slug: "trader-boost", name: "Trader Boost", tagline: "Stock up before the rush",
    who: "Market traders and stall owners", min: 200_000, max: 1_500_000, tenures: [3, 4, 6],
    monthlyRate: 0.045, feeRate: 0.01, checklist: ["id", "statement", "business_proof", "bvn"], color: "marigold",
  },
  {
    slug: "shop-restock", name: "Shop Restock", tagline: "Keep your shelves full",
    who: "Shops, salons, pharmacies and small retailers", min: 500_000, max: 3_000_000, tenures: [3, 6, 9],
    monthlyRate: 0.04, feeRate: 0.01, checklist: ["id", "statement", "business_proof", "utility", "bvn"], color: "sky",
  },
  {
    slug: "business-grow", name: "Business Grow", tagline: "Equipment, expansion, bigger orders",
    who: "Registered small businesses", min: 1_000_000, max: 5_000_000, tenures: [6, 9, 12],
    monthlyRate: 0.035, feeRate: 0.015, checklist: ["id", "statement", "business_proof", "utility", "cac", "guarantor", "bvn"], color: "navy",
  },
];

export const TEMPLATES: Record<string, { name: string; text: string }> = {
  ack_new: { name: "New enquiry: thanks + next step", text: "Hi {first_name}, thank you for reaching out to Fenwa Credit. I'm Ada, the assistant. Your reference is {ref}. To move your application forward we still need: {missing_list}. You can send them here, and a loan officer will review once they are in." },
  docs_request: { name: "Ask for missing documents", text: "Hi {first_name}, thanks for the update. To complete application {ref} we still need: {missing_list}. Clear photos or PDFs are fine." },
  docs_received: { name: "Documents received", text: "Hi {first_name}, we have received your {received_list}. Thank you. {next_step}" },
  secure_link: { name: "Sensitive data warning + secure link", text: "Hi {first_name}, for your safety please don't send your BVN, card number, PIN or OTP in chat. We have hidden it from our records. Please use our secure form instead: {secure_link}. Fenwa will never ask for your PIN or OTP." },
  faq_documents: { name: "FAQ: what documents", text: "Hi {first_name}, for {product} you'll need: {checklist}. The BVN check is done on our secure page, never in chat." },
  faq_timing: { name: "FAQ: how long it takes", text: "Hi {first_name}, once every document is in, a loan officer reviews within 1 working day, and approved loans are usually paid out within 48 hours." },
  faq_products: { name: "FAQ: products and amounts", text: "Hi {first_name}, we offer Trader Boost (₦200k–₦1.5m), Shop Restock (₦500k–₦3m) and Business Grow (₦1m–₦5m). You can apply at {apply_link}." },
};

export const THRESHOLDS = { confidence: 0.7, dailyModelCap: 150, chaserDays: [1, 3, 7], approvalDueMins: 60, escalationDueMins: 15 };

export const OFFICERS = [
  { id: "tolu", name: "Tolu Adeyemi", email: "tolu@fenwa.demo", role: "officer" as const },
  { id: "chidinma", name: "Chidinma Eze", email: "chidinma@fenwa.demo", role: "officer" as const },
  { id: "musa", name: "Musa Abdullahi", email: "musa@fenwa.demo", role: "officer" as const },
  { id: "funke", name: "Funke Bello", email: "funke@fenwa.demo", role: "manager" as const },
];

export const productBySlug = (s: string) => PRODUCTS.find((p) => p.slug === s);
export const itemLabel = (k: string) => CHECKLIST.find((c) => c.key === k)?.label ?? k;
