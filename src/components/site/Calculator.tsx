"use client";
import { useState } from "react";
import Link from "next/link";
import { PRODUCTS } from "@/lib/defaults";
import { naira, repayment } from "@/lib/format";
import { Rolling } from "@/components/ui/motion";

export function Calculator() {
  const [slug, setSlug] = useState(PRODUCTS[0].slug);
  const p = PRODUCTS.find((x) => x.slug === slug)!;
  const [amount, setAmount] = useState(800_000);
  const [months, setMonths] = useState(p.tenures[1]);
  const amt = Math.min(Math.max(amount, p.min), p.max);
  const m = p.tenures.includes(months) ? months : p.tenures[0];
  const r = repayment(amt, m, p.monthlyRate, p.feeRate);

  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-white md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-7 p-7 md:p-9">
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Loan</legend>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PRODUCTS.map((x) => (
              <label key={x.slug} className={`cursor-pointer rounded-2xl border px-3 py-3 text-center text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-navy-700 ${slug === x.slug ? "border-navy-800 bg-navy-800 text-white" : "border-line text-navy-900 hover:border-navy-300"}`}>
                <input type="radio" name="product" value={x.slug} checked={slug === x.slug} onChange={() => { setSlug(x.slug); setAmount(Math.min(Math.max(amount, x.min), x.max)); }} className="sr-only" />
                {x.name}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="amt" className="text-sm font-semibold text-navy-900">Amount</label>
            <span className="display text-2xl font-bold text-navy-900"><Rolling value={amt} format={naira} /></span>
          </div>
          <input id="amt" type="range" min={p.min} max={p.max} step={50_000} value={amt} onChange={(e) => setAmount(+e.target.value)} className="mt-3 w-full accent-navy-800" />
          <div className="mt-1 flex justify-between text-xs text-muted"><span>{naira(p.min)}</span><span>{naira(p.max)}</span></div>
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-navy-900">Months to repay</legend>
          <div className="mt-3 flex gap-2">
            {p.tenures.map((t) => (
              <label key={t} className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-navy-700 ${m === t ? "border-marigold-500 bg-marigold-500 text-navy-950" : "border-line text-navy-900"}`}>
                <input type="radio" name="months" value={t} checked={m === t} onChange={() => setMonths(t)} className="sr-only" />{t}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex flex-col bg-navy-900 p-7 text-white md:p-9" aria-live="polite">
        <p className="text-sm text-navy-200">Monthly repayment</p>
        <p className="display mt-1 text-5xl font-bold text-marigold-400"><Rolling value={r.monthly} format={naira} /></p>
        <dl className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm">
          {[["Interest", `${(p.monthlyRate * 100).toFixed(1)}% a month, flat`, r.interest], ["One-off fee", `${(p.feeRate * 100).toFixed(1)}%, taken at payout`, r.fee], ["Total to repay", `over ${m} months`, r.total]].map(([a, b, v]) => (
            <div key={a as string} className="flex items-start justify-between gap-4">
              <dt><span className="font-semibold">{a as string}</span><br /><span className="text-xs text-navy-300">{b as string}</span></dt>
              <dd className="tabular font-semibold">{naira(v as number)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-navy-300">An illustration, not an offer. A loan officer confirms your final terms.</p>
        <Link href={`/apply?product=${p.slug}&amount=${amt}&months=${m}`} className="mt-auto rounded-full bg-marigold-500 px-6 py-3.5 text-center font-semibold text-navy-950 hover:bg-marigold-400 max-md:mt-6">Apply for {naira(amt)}</Link>
      </div>
    </div>
  );
}
