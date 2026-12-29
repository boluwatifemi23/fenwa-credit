import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock3, EyeOff, FileCheck2, Inbox, MessageCircle, ShieldCheck, UserRoundCheck, Workflow } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ChatDemo } from "@/components/site/ChatDemo";
import { Reveal } from "@/components/ui/motion";
import { PRODUCTS, itemLabel } from "@/lib/defaults";
import { nairaShort } from "@/lib/format";

const FAQ = [
  ["Who is Ada?", "Ada is Fenwa's AI assistant. She reads your message, tells you exactly what is still needed, and prepares everything for a loan officer. She never decides on a loan: a person does."],
  ["Can I apply on WhatsApp?", "Yes. Send us a message and Ada will reply in minutes with what you need. You can also apply on this website or by email; it all lands in one place."],
  ["Will you ask for my BVN in chat?", "No. If you send a BVN, card number, PIN or OTP, Ada hides it from our records straight away and sends you our secure page. We never ask for your PIN or OTP."],
  ["How fast is the money paid?", "Once every document is in, a loan officer reviews within 1 working day. Approved loans are usually paid within 48 hours."],
  ["How much does it cost?", "It depends on the loan. Our calculator shows the monthly repayment, interest and fee before you apply."],
];

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 md:grid-cols-[1.1fr_1fr] md:pt-20">
            <div>
              <Reveal>
                <p className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-3 py-1 text-xs font-semibold text-navy-700">
                  <span className="size-2 animate-pulse-dot rounded-full bg-emerald-500" /> Ada is answering now · English and Pidgin
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="display mt-5 text-5xl font-bold leading-[1.02] text-navy-900 md:text-7xl">
                  Working capital for Lagos traders, <span className="relative whitespace-nowrap"><span className="relative z-10">answered in minutes</span><span className="absolute inset-x-0 bottom-1 -z-0 h-4 bg-marigold-400/70 md:h-5" /></span>.
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                  Loans from ₦200,000 to ₦5,000,000 for market traders, shops and small businesses. Message us on WhatsApp, email or this website: Ada tells you exactly what's needed, and a loan officer makes the decision.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/apply" className="inline-flex items-center gap-2 rounded-full bg-marigold-500 px-6 py-3.5 font-semibold text-navy-950 shadow-lg shadow-marigold-500/30 transition hover:bg-marigold-400">Apply in 3 minutes <ArrowRight className="size-4" aria-hidden /></Link>
                  <Link href="/loans" className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-white px-6 py-3.5 font-semibold text-navy-900 transition hover:border-navy-400">See loans and calculator</Link>
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                  {[["2 min", "typical first reply"], ["1 day", "officer review"], ["48 hrs", "to payout"]].map(([a, b]) => (
                    <div key={b}><dt className="sr-only">{b}</dt><dd className="display text-3xl font-bold text-navy-900">{a}</dd><dd className="text-xs text-muted">{b}</dd></div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <Reveal delay={0.1}><ChatDemo /></Reveal>
          </div>
        </section>

        {/* Promise strip */}
        <section aria-label="Our promises" className="border-y border-line bg-white">
          <ul className="mx-auto grid max-w-6xl gap-6 px-5 py-6 text-sm font-medium text-navy-900 md:grid-cols-3">
            {[[Clock3, "Every message answered, day or night"], [UserRoundCheck, "A person approves every loan decision"], [EyeOff, "We never ask for your PIN, OTP or card"]].map(([I, t]) => {
              const Icon = I as typeof Clock3;
              return <li key={t as string} className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-navy-50"><Icon className="size-4 text-navy-700" aria-hidden /></span>{t as string}</li>;
            })}
          </ul>
        </section>

        {/* Products */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <Reveal><p className="text-sm font-semibold uppercase tracking-wider text-marigold-800">Loans</p></Reveal>
          <Reveal delay={0.05}><h2 className="display mt-2 max-w-2xl text-4xl font-bold text-navy-900 md:text-5xl">Three loans, built around how Lagos businesses actually trade.</h2></Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.slug} delay={0.05 * i}>
                <article className={`flex h-full flex-col rounded-3xl p-7 ${p.color === "navy" ? "bg-navy-900 text-white" : "border border-line bg-white"}`}>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${p.color === "navy" ? "text-marigold-400" : "text-navy-500"}`}>{p.who}</p>
                  <h3 className={`display mt-3 text-3xl font-bold ${p.color === "navy" ? "" : "text-navy-900"}`}>{p.name}</h3>
                  <p className={`mt-1 ${p.color === "navy" ? "text-navy-200" : "text-muted"}`}>{p.tagline}</p>
                  <p className="display mt-6 text-2xl font-bold">{nairaShort(p.min)} – {nairaShort(p.max)}</p>
                  <p className={`text-sm ${p.color === "navy" ? "text-navy-200" : "text-muted"}`}>{p.tenures[0]} to {p.tenures.at(-1)} months · from {(p.monthlyRate * 100).toFixed(1)}% a month</p>
                  <ul className={`mt-6 space-y-2 border-t pt-5 text-sm ${p.color === "navy" ? "border-white/10 text-navy-100" : "border-line text-navy-800"}`}>
                    {p.checklist.map((k) => <li key={k} className="flex items-center gap-2"><FileCheck2 className="size-4 shrink-0 text-marigold-500" aria-hidden />{itemLabel(k)}</li>)}
                  </ul>
                  <Link href={`/apply?product=${p.slug}`} className={`mt-auto inline-flex items-center gap-2 pt-7 font-semibold ${p.color === "navy" ? "text-marigold-400" : "text-navy-700"}`}>Apply for {p.name} <ArrowRight className="size-4" aria-hidden /></Link>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* How Ada works */}
        <section id="ada" className="scroll-mt-28 bg-navy-950 text-white">
          <div className="grain">
            <div className="mx-auto max-w-6xl px-5 py-20">
              <Reveal><p className="text-sm font-semibold uppercase tracking-wider text-marigold-400">How Ada works</p></Reveal>
              <Reveal delay={0.05}><h2 className="display mt-2 max-w-3xl text-4xl font-bold md:text-5xl">An assistant that does the paperwork, and a person who makes the call.</h2></Reveal>
              <div className="mt-12 grid gap-5 md:grid-cols-4">
                {[
                  [Inbox, "One inbox", "WhatsApp, email and the website land in one place, joined by customer."],
                  [MessageCircle, "Answers from our policy", "Reads English and Pidgin, and answers policy questions only from Fenwa's own documents, showing the source."],
                  [Workflow, "Keeps the CRM right", "Creates the record and the officer's task in Zoho CRM through Make. No copying by hand."],
                  [BadgeCheck, "Knows its limits", "Anything about money or a complaint goes to a person. Every decision is logged with the reason."],
                ].map(([I, t, d], i) => {
                  const Icon = I as typeof Inbox;
                  return (
                    <Reveal key={t as string} delay={0.05 * i}>
                      <div className="h-full rounded-3xl border border-white/10 bg-white/5 p-6">
                        <span className="grid size-11 place-items-center rounded-2xl bg-marigold-500 text-navy-950"><Icon className="size-5" aria-hidden /></span>
                        <h3 className="mt-5 text-lg font-semibold">{t as string}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-navy-200">{d as string}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
              <Reveal delay={0.1}>
                <div className="mt-10 flex flex-col gap-6 rounded-3xl bg-marigold-500 p-7 text-navy-950 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <ShieldCheck className="mt-1 size-7 shrink-0" aria-hidden />
                    <div>
                      <p className="display text-2xl font-bold">What Ada will never do</p>
                      <p className="mt-1 max-w-2xl text-sm">Approve a loan. Promise a rate that isn't on our rate card. Ask for your BVN, PIN, OTP or card number in chat. Answer a complaint on her own.</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2"><Link href="/try-ada" className="rounded-full bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800">Try Ada yourself</Link><Link href="/console/log" className="rounded-full border border-navy-950 px-5 py-3 text-sm font-semibold text-navy-950 hover:bg-white/30">See her decisions</Link></div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-28 px-5 py-20">
          <h2 className="display text-4xl font-bold text-navy-900">Questions</h2>
          <div className="mt-8 divide-y divide-line rounded-3xl border border-line bg-white">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy-900">
                  {q}<span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-700 transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/apply" className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-7 py-4 font-semibold text-white hover:bg-navy-700">Start your application <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
