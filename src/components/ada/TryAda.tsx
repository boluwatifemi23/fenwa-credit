"use client";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Ban, BookOpenText, Bot, CheckCheck, EyeOff, FileSearch, Languages, ListChecks, Loader2, PenLine, Scale, ShieldAlert, Siren, Sparkles, UserRoundCheck } from "lucide-react";
import { tryAda } from "@/lib/agent-actions";
import { INTENTS, RULES } from "@/lib/labels";
import { itemLabel } from "@/lib/defaults";
import { naira } from "@/lib/format";
import type { Decision } from "@/lib/agent/types";

const EXAMPLES: [string, string][] = [
  ["Early repayment", "Can I pay off my loan early? Is there a penalty?"],
  ["Collateral (Pidgin)", "Una dey collect land papers before una give loan?"],
  ["Not registered", "My business is not registered with CAC. Can I still apply?"],
  ["Pidgin enquiry", "Abeg I wan collect loan for my provisions shop for Festac. Like 800k for 4 months. How e dey work?"],
  ["Approval question", "Hello, I applied last week for 1.5m. Is my loan approved? When will the money enter?"],
  ["Sends a BVN", "Good evening, my BVN is 22198765432. Please check if I qualify for 300k."],
  ["Fraud warning", "Someone called me from a 0909 number saying he is from Fenwa and asked for my OTP to release my loan."],
  ["Documents", "Please find attached my ID card and 6 months bank statement for my application."],
  ["Repayment", "Market slow small this month. I fit pay half now and half next week?"],
  ["Spam", "Get 10,000 backlinks today!! Rank #1 on Google guaranteed. Reply YES."],
];

const ACTION_VIEW = {
  send: { label: "Sent by Ada", icon: CheckCheck, tone: "bg-emerald-700 text-white", note: "An approved template filled in by the app, or an answer taken only from Fenwa's documents." },
  approve: { label: "Held for a loan officer", icon: UserRoundCheck, tone: "bg-marigold-500 text-navy-950", note: "Ada prepared a draft. Nothing goes out until a person approves it." },
  escalate: { label: "Escalated to the manager", icon: Siren, tone: "bg-red-700 text-white", note: "Complaints and possible fraud always go to a person." },
  spam: { label: "Marked as spam", icon: Ban, tone: "bg-zinc-700 text-white", note: "No reply is sent." },
};

export function TryAda({ dark = false }: { dark?: boolean }) {
  const [text, setText] = useState(EXAMPLES[0][1]);
  const [channel, setChannel] = useState<"whatsapp" | "email" | "web">("whatsapp");
  const [name, setName] = useState("Amaka Obi");
  const [d, setD] = useState<Decision | null>(null);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const run = () => start(async () => {
    setErr(""); setD(null);
    const r = await tryAda(text, channel, name);
    if ("error" in r && r.error) setErr(r.error);
    else if ("decision" in r && r.decision) setD(r.decision);
  });

  const steps = d ? [
    { icon: EyeOff, title: "1 · Prepare", body: d.input.hidden.length ? <span className="font-semibold text-red-700">Hidden before anything was saved: {d.input.hidden.join(", ")}.</span> : "Nothing sensitive found. Message cleaned and joined with earlier messages." },
    { icon: BookOpenText, title: "1b · Look up (RAG)", body: <>
      <span className="block text-xs">{d.knowledge.method === "embeddings" ? `Meaning search (${d.knowledge.model})` : "Keyword search (no embedding key)"} across Fenwa's policy documents:</span>
      <span className="mt-1.5 flex flex-wrap gap-1.5">{d.knowledge.hits.map((h) => (
        <span key={h.id} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${h.used ? "bg-emerald-50 text-emerald-800 ring-emerald-300" : h.relevant ? "bg-navy-50 text-navy-800 ring-navy-200" : "bg-white text-muted ring-line"}`}>
          {h.title} · {h.heading} · {Math.round(h.score * 100)}%{h.used ? " · used" : ""}
        </span>))}</span></> },
    { icon: Languages, title: "2 · Understand", body: <>{INTENTS[d.result.intent]?.label} · {d.result.language === "pcm" ? "Pidgin" : "English"} · {d.result.sentiment} · <strong>{Math.round(d.result.confidence * 100)}% sure</strong></> },
    { icon: FileSearch, title: "3 · Extract", body: Object.keys(d.result.fields).length ? Object.entries(d.result.fields).map(([k, v]) => `${k.replace(/_ngn|_/g, " ").trim()}: ${k === "amount_ngn" ? naira(Number(v)) : v}`).join(" · ") : "No details to pull out." },
    { icon: ListChecks, title: "4 · Check", body: ["new_enquiry", "documents_sent"].includes(d.result.intent) ? (d.missing.length ? `Still needed: ${d.missing.map(itemLabel).join(", ")}` : "Nothing missing.") : "Not an application message." },
    { icon: PenLine, title: "5 · Draft", body: d.result.template ? `Template “${d.result.template}”, filled in by the app.` : d.result.sources.length ? "Answer written only from the documents above." : d.reply ? "Free-text draft (cannot be sent without a person)." : "No reply." },
    { icon: Scale, title: "6 · Decide", body: d.rules.map((r) => RULES[r] ?? r).join(" · ") },
  ] : [];
  const A = d ? ACTION_VIEW[d.action] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className={`rounded-3xl p-6 ${dark ? "bg-navy-900 text-white" : "border border-line bg-white"}`}>
        <label htmlFor="msg" className="text-sm font-semibold">Write as a customer</label>
        <textarea id="msg" value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={1000}
          className="mt-2 w-full rounded-2xl border border-line bg-white p-4 text-ink outline-none focus:border-navy-500" />
        <p className="mt-3 text-xs font-semibold">Or try one:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map(([l, t]) => (
            <button key={l} type="button" onClick={() => { setText(t); setD(null); }} aria-pressed={text === t}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${text === t ? "bg-marigold-500 text-navy-950" : dark ? "bg-white/10 hover:bg-white/20" : "bg-navy-50 text-navy-800 hover:bg-navy-100"}`}>{l}</button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="nm" className="text-xs font-semibold">Customer name</label>
            <input id="nm" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none" />
          </div>
          <div>
            <label htmlFor="ch" className="text-xs font-semibold">Channel</label>
            <select id="ch" value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none">
              <option value="whatsapp">WhatsApp</option><option value="email">Email</option><option value="web">Website</option>
            </select>
          </div>
        </div>
        <button onClick={run} disabled={pending} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-marigold-500 px-6 py-3.5 font-semibold text-navy-950 transition hover:bg-marigold-400 disabled:opacity-70">
          {pending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Ada is reading…</> : <><Sparkles className="size-4" aria-hidden /> Ask Ada</>}
        </button>
        <p className={`mt-3 text-xs ${dark ? "text-navy-200" : "text-muted"}`}>Nothing is sent or saved. Don't type real personal details.</p>
      </div>

      <div aria-live="polite" className="min-h-[420px]">
        {err && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-800">{err}</p>}
        {!d && !err && (
          <div className={`grid h-full place-items-center rounded-3xl border-2 border-dashed p-8 text-center ${dark ? "border-white/20 text-navy-200" : "border-navy-200 text-muted"}`}>
            <div><Bot className="mx-auto size-10 opacity-60" aria-hidden /><p className="mt-3 max-w-xs text-sm">{pending ? "Reading the message…" : "Ada's six steps and her final decision will appear here."}</p></div>
          </div>
        )}
        <AnimatePresence>
          {d && A && (
            <div className="space-y-3">
              <ol className="space-y-2">
                {steps.map((st, i) => (
                  <motion.li key={st.title} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}
                    className="flex gap-3 rounded-2xl border border-line bg-white p-3.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-700"><st.icon className="size-4" aria-hidden /></span>
                    <div className="min-w-0 text-sm"><p className="font-semibold text-navy-900">{st.title}</p><p className="text-muted">{st.body}</p></div>
                  </motion.li>
                ))}
              </ol>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="overflow-hidden rounded-3xl border border-line bg-white">
                <div className={`flex items-center gap-2 px-5 py-3 font-semibold ${A.tone}`}><A.icon className="size-5" aria-hidden />{A.label}</div>
                <div className="p-5">
                  <p className="text-xs text-muted">{A.note}</p>
                  {d.reply && <p className={`mt-3 whitespace-pre-line rounded-2xl p-4 text-sm leading-relaxed ${d.action === "send" ? "bg-[#d9fdd3] text-ink" : "border-2 border-dashed border-marigold-500 bg-marigold-50 text-ink"}`}>{d.reply}</p>}
                  {d.knowledge.hits.some((h) => h.used) && <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-emerald-800"><BookOpenText className="size-3.5" aria-hidden /> Source: {d.knowledge.hits.filter((h) => h.used).map((h) => `${h.title} – ${h.heading}`).join("; ")}</p>}
                  <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[11px] text-muted">
                    <ShieldAlert className="size-3.5" aria-hidden />{d.meta.model} · {d.meta.tokens} tokens · {(d.meta.ms / 1000).toFixed(1)}s{d.meta.fallbackReason ? ` · ${d.meta.fallbackReason}` : ""}
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
