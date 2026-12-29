import { TEMPLATES, itemLabel, productBySlug } from "@/lib/defaults";

const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

export function renderTemplate(key: string, ctx: { firstName: string; ref?: string; missing: string[]; received: string[]; product?: string }) {
  let text = TEMPLATES[key]?.text ?? "";
  if (!ctx.ref) text = text.replace(/[^.]*\{ref\}[^.]*\./g, ""); // no application yet: drop the reference sentence
  const p = ctx.product ? productBySlug(ctx.product) : undefined;
  const missing = ctx.missing.map((k) => (k === "bvn" ? "the BVN check on our secure page" : itemLabel(k).replace(/^([A-Z])/, (c) => c.toLowerCase())));
  const values: Record<string, string> = {
    first_name: ctx.firstName,
    ref: ctx.ref ?? "",
    missing_list: missing.length ? list(missing) : "nothing else",
    received_list: list(ctx.received.map((k) => itemLabel(k).replace(/^([A-Z])/, (c) => c.toLowerCase()))) || "documents",
    next_step: missing.length ? `We still need ${list(missing)}. Once they arrive a loan officer will review.` : "Your application is complete and goes to a loan officer for review.",
    secure_link: "fenwa.demo/secure",
    product: p?.name ?? "our loans",
    checklist: list((p?.checklist ?? ["id", "statement", "business_proof", "bvn"]).map((k) => itemLabel(k).replace(/^([A-Z])/, (c) => c.toLowerCase()))),
    apply_link: "fenwa.demo/apply",
  };
  return text.replace(/\{([a-z_]+)\}/g, (_, k) => values[k] ?? "");
}
