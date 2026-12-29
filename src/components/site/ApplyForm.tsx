"use client";
import { useActionState, useState } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { submitApplication, type ApplyState } from "@/lib/apply";
import { PRODUCTS } from "@/lib/defaults";
import { naira } from "@/lib/format";

const TYPES = ["Market trader", "Shop or supermarket", "Salon or barbing", "Pharmacy or chemist", "Fashion and tailoring", "Food and catering", "Phones and electronics", "Building materials", "Transport and logistics", "Farming and poultry", "Other"];

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">{label}</label>
      {hint && <p id={`${id}-hint`} className="mt-0.5 text-xs text-muted">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && <p id={`${id}-err`} className="mt-1.5 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}
const input = "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink outline-none transition focus:border-navy-500 aria-[invalid=true]:border-red-500";

export function ApplyForm({ initial }: { initial: { product?: string; amount?: string; months?: string } }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const [slug, setSlug] = useState(v.product ?? initial.product ?? PRODUCTS[0].slug);
  const p = PRODUCTS.find((x) => x.slug === slug) ?? PRODUCTS[0];
  const err = (k: string) => (e[k] ? { "aria-invalid": true, "aria-describedby": `${k}-err` } : {});

  return (
    <form action={action} noValidate className="space-y-6">
      {Object.keys(e).length > 0 && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">Please fix the {Object.keys(e).length === 1 ? "field" : "fields"} marked below.</p>}
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <fieldset className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <legend className="px-2 text-xs font-semibold uppercase tracking-wider text-navy-500">The loan</legend>
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Loan">
          {PRODUCTS.map((x) => (
            <label key={x.slug} className={`cursor-pointer rounded-2xl border p-4 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-navy-700 ${slug === x.slug ? "border-navy-800 bg-navy-800 text-white" : "border-line hover:border-navy-300"}`}>
              <input type="radio" name="product" value={x.slug} checked={slug === x.slug} onChange={() => setSlug(x.slug)} className="sr-only" />
              <span className="block font-semibold">{x.name}</span>
              <span className={`text-xs ${slug === x.slug ? "text-navy-200" : "text-muted"}`}>{naira(x.min)} – {naira(x.max)}</span>
            </label>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="amount" label="Amount (₦)" error={e.amount} hint={`${naira(p.min)} to ${naira(p.max)}`}>
            <input id="amount" name="amount" inputMode="numeric" defaultValue={v.amount ?? initial.amount ?? ""} className={input} {...err("amount")} />
          </Field>
          <Field id="months" label="Months to repay" error={e.months}>
            <select id="months" name="months" defaultValue={v.months ?? initial.months ?? String(p.tenures[1])} key={slug} className={input} {...err("months")}>
              {p.tenures.map((t) => <option key={t} value={t}>{t} months</option>)}
            </select>
          </Field>
        </div>
        <Field id="purpose" label="What is the money for?" error={e.purpose} hint="One or two sentences, e.g. “Stock for the Christmas rush.”">
          <textarea id="purpose" name="purpose" rows={3} defaultValue={v.purpose} className={input} {...err("purpose")} />
        </Field>
      </fieldset>

      <fieldset className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <legend className="px-2 text-xs font-semibold uppercase tracking-wider text-navy-500">You and your business</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="name" label="Full name" error={e.name}><input id="name" name="name" autoComplete="name" defaultValue={v.name} className={input} {...err("name")} /></Field>
          <Field id="phone" label="Phone (WhatsApp)" error={e.phone}><input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} placeholder="0803 123 4567" className={input} {...err("phone")} /></Field>
          <Field id="email" label="Email (optional)" error={e.email}><input id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} className={input} {...err("email")} /></Field>
          <Field id="businessName" label="Business name" error={e.businessName}><input id="businessName" name="businessName" autoComplete="organization" defaultValue={v.businessName} className={input} {...err("businessName")} /></Field>
        </div>
        <Field id="businessType" label="What does your business do?" error={e.businessType}>
          <select id="businessType" name="businessType" defaultValue={v.businessType ?? ""} className={input} {...err("businessType")}>
            <option value="" disabled>Choose one</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
      </fieldset>

      <div className="flex items-start gap-3 rounded-2xl bg-navy-50 p-4 text-sm text-navy-900">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-navy-700" aria-hidden />
        <p>No BVN here. We check it later on a secure page, and we'll never ask for your PIN or OTP.</p>
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm text-navy-900">
          <input type="checkbox" name="consent" defaultChecked={v.consent === "on"} className="mt-0.5 size-5 accent-navy-800" {...err("consent")} />
          <span>I agree that Fenwa may contact me on WhatsApp, phone or email about this application. (Demo: nothing real is sent.)</span>
        </label>
        {e.consent && <p id="consent-err" className="mt-1.5 text-sm font-medium text-red-700">{e.consent}</p>}
      </div>
      <button disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-marigold-500 px-6 py-4 font-semibold text-navy-950 shadow-lg shadow-marigold-500/25 transition hover:bg-marigold-400 disabled:opacity-70 sm:w-auto">
        {pending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Sending…</> : <>Send application <ArrowRight className="size-4" aria-hidden /></>}
      </button>
    </form>
  );
}
