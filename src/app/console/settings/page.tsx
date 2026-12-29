import { getOfficers, getSettings } from "@/lib/console-data";
import { Card, PageTitle } from "@/components/console/ui";
import { naira } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function Settings() {
  const [st, officers] = await Promise.all([getSettings(), getOfficers()]);
  const t = st.thresholds as { confidence: number; dailyModelCap: number; chaserDays: number[]; approvalDueMins: number; escalationDueMins: number };
  return (
    <div className="space-y-6">
      <PageTitle title="Settings" sub="What Ada works from. Ada reads these on every message, so a change here changes her behaviour without code. Editing arrives in stage 6." />

      <section aria-labelledby="rc">
        <h2 id="rc" className="mb-3 font-semibold text-navy-900">Rate card and checklists</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {st.products.map((p) => (
            <Card key={p.slug} className="p-5">
              <p className="display text-xl font-bold text-navy-900">{p.name}</p>
              <p className="text-sm text-muted">{naira(p.min)} – {naira(p.max)} · {p.tenures.join("/")} months</p>
              <p className="mt-3 text-sm"><span className="font-semibold text-navy-900">{(p.monthlyRate * 100).toFixed(1)}%</span> a month flat · <span className="font-semibold text-navy-900">{(p.feeRate * 100).toFixed(1)}%</span> fee</p>
              <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm text-navy-800">{p.checklist.map((k) => <li key={k}>• {st.checklist.find((c) => c.key === k)?.label}</li>)}</ul>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="tp">
        <h2 id="tp" className="mb-3 font-semibold text-navy-900">Approved templates <span className="font-normal text-muted">(the only words Ada may send without a person)</span></h2>
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(st.templates).map(([k, v]) => (
            <Card key={k} className="p-5">
              <p className="flex items-center justify-between gap-2"><span className="font-semibold text-navy-900">{v.name}</span><code className="rounded bg-navy-50 px-2 py-0.5 text-xs text-navy-700">{k}</code></p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{v.text.split(/(\{[a-z_]+\})/).map((part, i) => part.startsWith("{") ? <mark key={i} className="rounded bg-marigold-100 px-1 text-marigold-900">{part}</mark> : part)}</p>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold text-navy-900">Guardrail settings</h2>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
            <dt className="text-muted">Below this confidence, a person checks</dt><dd className="font-semibold">{Math.round(t.confidence * 100)}%</dd>
            <dt className="text-muted">Model calls allowed per day</dt><dd className="font-semibold">{t.dailyModelCap}</dd>
            <dt className="text-muted">Document chasers on day</dt><dd className="font-semibold">{t.chaserDays.join(", ")}</dd>
            <dt className="text-muted">Officer task due (approvals)</dt><dd className="font-semibold">{t.approvalDueMins} min</dd>
            <dt className="text-muted">Manager task due (escalations)</dt><dd className="font-semibold">{t.escalationDueMins} min</dd>
          </dl>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold text-navy-900">Team (assigned in turn)</h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {officers.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2">
                <span><span className="font-medium text-navy-900">{o.name}</span><span className="block text-xs text-muted">{o.email}</span></span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.role === "manager" ? "bg-navy-800 text-white" : "bg-navy-50 text-navy-700"}`}>{o.role === "manager" ? "Manager" : "Loan officer"}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
