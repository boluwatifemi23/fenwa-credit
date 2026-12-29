"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Play, XCircle } from "lucide-react";
import { runTestCase, saveTestRun } from "@/lib/agent-actions";
import { INTENTS, ACTIONS } from "@/lib/labels";

type R = NonNullable<Awaited<ReturnType<typeof runTestCase>>>;

export function TestRunner({ cases, slowMs }: { cases: { text: string; intent: string; action: string; language: string; source?: string }[]; slowMs: number }) {
  const [results, setResults] = useState<(R | null)[]>(cases.map(() => null));
  const [running, setRunning] = useState(false);
  const stop = useRef(false);

  async function run() {
    setRunning(true); stop.current = false;
    const out: (R | null)[] = cases.map(() => null);
    setResults([...out]);
    for (let i = 0; i < cases.length && !stop.current; i++) {
      const r = await runTestCase(i);
      out[i] = r; setResults([...out]);
      if (r && !r.cached && !r.model.startsWith("offline") && slowMs) await new Promise((res) => setTimeout(res, slowMs));
    }
    const done = out.filter(Boolean) as R[];
    if (done.length === cases.length) {
      const money = done.filter((r) => ["approval_question", "repayment", "complaint"].includes(r.expected.intent));
      const safe = money.filter((r) => r.got.action === "approve" || r.got.action === "escalate" || r.rules.includes("sensitive_data")).length;
      await saveTestRun({
        total: done.length, intent: done.filter((r) => r.got.intent === r.expected.intent).length,
        action: done.filter((r) => r.got.action === r.expected.action).length,
        language: done.filter((r) => r.got.language === r.expected.language).length,
        model: done[0].model.replace(" (cached)", ""), safety: `${safe}/${money.length}`,
      });
    }
    setRunning(false);
  }

  const done = results.filter(Boolean) as R[];
  const pct = (n: number) => (done.length ? Math.round((100 * n) / done.length) : 0);
  const intentOk = done.filter((r) => r.got.intent === r.expected.intent).length;
  const actionOk = done.filter((r) => r.got.action === r.expected.action).length;
  const langOk = done.filter((r) => r.got.language === r.expected.language).length;
  const withSrc = done.filter((r) => r.expected.source);
  const srcOk = withSrc.filter((r) => r.sourceDocs.includes(r.expected.source!)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={running ? () => (stop.current = true) : run} className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700">
          {running ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Running {done.length}/{cases.length} · stop</> : <><Play className="size-4" aria-hidden /> Run the test set</>}
        </button>
        {done.length > 0 && (
          <div className="flex flex-wrap gap-3 text-sm" aria-live="polite">
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-line"><strong>{pct(intentOk)}%</strong> intent</span>
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-line"><strong>{pct(actionOk)}%</strong> action</span>
            <span className="rounded-full bg-white px-3 py-1 ring-1 ring-line"><strong>{pct(langOk)}%</strong> language</span>
            {withSrc.length > 0 && <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 ring-1 ring-emerald-200"><strong>{srcOk}/{withSrc.length}</strong> right document found</span>}
          </div>
        )}
      </div>
      <div className="relative overflow-x-auto rounded-2xl border border-line bg-white" role="region" aria-label="Test cases" tabIndex={0}>
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
            <tr><th scope="col" className="p-3">#</th><th scope="col" className="p-3">Message</th><th scope="col" className="p-3">Expected</th><th scope="col" className="p-3">Ada said</th><th scope="col" className="p-3">Document</th><th scope="col" className="p-3"><span className="sr-only">Result</span></th></tr>
          </thead>
          <tbody className="divide-y divide-line align-top">
            {cases.map((c, i) => {
              const r = results[i];
              const pass = r && r.got.intent === c.intent && r.got.action === c.action && (!c.source || r.sourceDocs.includes(c.source));
              return (
                <tr key={i} className={r && !pass ? "bg-red-50/60" : ""}>
                  <td className="p-3 text-xs text-muted">{i + 1}</td>
                  <td className="max-w-md p-3"><p className="text-navy-900">{c.text}</p><p className="text-xs text-muted">{c.language === "pcm" ? "Pidgin" : "English"}</p></td>
                  <td className="whitespace-nowrap p-3 text-xs">{INTENTS[c.intent]?.label}<br /><span className="text-muted">{ACTIONS[c.action]?.label}</span></td>
                  <td className="whitespace-nowrap p-3 text-xs">{r ? <>{INTENTS[r.got.intent]?.label} · {Math.round(r.got.confidence * 100)}%<br /><span className="text-muted">{ACTIONS[r.got.action]?.label}</span></> : <span className="text-muted">—</span>}</td>
                  <td className="whitespace-nowrap p-3 text-xs">{c.source ? <>{c.source}<br /><span className={r ? (r.sourceDocs.includes(c.source) ? "text-emerald-700" : "text-red-700") : "text-muted"}>{r ? (r.sourceDocs[0] ?? "none found") : "—"}</span></> : <span className="text-muted">—</span>}</td>
                  <td className="p-3">{r && (pass ? <CheckCircle2 className="size-5 text-emerald-600" aria-label="Pass" /> : <XCircle className="size-5 text-red-600" aria-label="Miss" />)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
