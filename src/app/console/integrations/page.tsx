import Link from "next/link";
import { ArrowRight, CircleCheck, CircleDashed, CircleX, Globe, ShieldCheck, Workflow, Database } from "lucide-react";
import { Card, PageTitle } from "@/components/console/ui";
import { IntegrationButtons } from "@/components/console/CrmControls";
import { getIntegrationData, makeConfig, stageMap } from "@/lib/crm/sync";
import { STAGES } from "@/lib/labels";
import { ago, lagosDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Integrations" };

const STATUS = {
  ok: { icon: CircleCheck, label: "OK", tone: "text-emerald-700" },
  failed: { icon: CircleX, label: "Failed", tone: "text-red-700" },
  skipped: { icon: CircleDashed, label: "Skipped", tone: "text-muted" },
} as const;

export default async function Integrations() {
  const cfg = makeConfig();
  const { log, queue, synced, lastOk } = await getIntegrationData();
  const map = stageMap();
  const failed = queue.filter((q) => q.job.status === "failed").length;

  return (
    <div className="space-y-6">
      <PageTitle title="Integrations" sub="New applications and stage changes go to Zoho CRM through a Make scenario. The app never waits for them: events queue here and retry on their own." />

      {/* the flow */}
      <Card className="p-5 md:p-6">
        <ol className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]" aria-label="How a record reaches Zoho">
          {[
            { icon: Globe, t: "Fenwa", d: "Website form or an officer's stage change saves the application, then queues one event." },
            { icon: Workflow, t: "Make scenario", d: "Custom webhook → check the shared secret → router: create, or update the stage." },
            { icon: Database, t: "Zoho CRM", d: "Contact + Deal created, or the Deal moved. Make answers with the Zoho IDs, saved here." },
          ].map((s, i) => (
            <li key={s.t} className="contents">
              {i > 0 && <ArrowRight className="hidden size-5 self-center text-navy-300 md:block" aria-hidden />}
              <div className="rounded-2xl bg-navy-50/60 p-4">
                <s.icon className="size-5 text-navy-700" aria-hidden />
                <p className="mt-2 font-semibold text-navy-900">{s.t}</p>
                <p className="mt-1 text-sm text-muted">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className={`p-4 ${cfg.connected ? "" : "border-marigold-300 bg-marigold-50"}`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Make</p>
          <p className="display mt-2 text-2xl font-bold text-navy-900">{cfg.connected ? "Connected" : "Not connected"}</p>
          <p className="text-xs text-muted">{cfg.connected ? "Webhook and secret are set" : cfg.urlLooksWrong ? "MAKE_WEBHOOK_URL doesn't look like a Make webhook" : cfg.secretTooShort ? "MAKE_SHARED_SECRET needs 16+ characters" : "Add the two settings below"}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Deals in Zoho</p>
          <p className="display mt-2 text-2xl font-bold tabular text-navy-900">{synced}</p>
          <p className="text-xs text-muted">applications with a Zoho deal ID</p>
        </Card>
        <Card className={`p-4 ${failed ? "border-red-200 bg-red-50" : ""}`}>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Queue</p>
          <p className="display mt-2 text-2xl font-bold tabular text-navy-900">{queue.length}</p>
          <p className="text-xs text-muted">{failed ? `${failed} stopped after 5 tries` : "waiting or retrying"}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Last success</p>
          <p className="display mt-2 text-2xl font-bold text-navy-900">{lastOk ? ago(lastOk) : "—"}</p>
          <p className="text-xs text-muted">{lastOk ? lagosDateTime(lastOk) : "nothing sent yet"}</p>
        </Card>
      </div>

      <Card className="p-5">
        <IntegrationButtons connected={cfg.connected} queued={queue.length} />
        {!cfg.connected && (
          <div className="mt-3 rounded-xl bg-navy-50/60 p-4 text-sm text-navy-900">
            <p className="font-semibold">To connect</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
              <li>Build the Make scenario (steps in <code className="text-navy-800">SETUP-MAKE-ZOHO.md</code>).</li>
              <li>Add <code className="text-navy-800">MAKE_WEBHOOK_URL</code> and <code className="text-navy-800">MAKE_SHARED_SECRET</code> to <code className="text-navy-800">.env.local</code> and to Vercel.</li>
              <li>Restart the app, then press <b>Send a test event</b>.</li>
            </ol>
          </div>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5 text-sm">
          <h2 className="font-semibold text-navy-900">What goes to Zoho</h2>
          <ul className="mt-3 space-y-1.5 text-muted">
            <li><b className="text-navy-900">Contact:</b> first and last name, phone, email, business name and type</li>
            <li><b className="text-navy-900">Deal:</b> “FW-ref · business”, amount, stage, closing date (14 days), product, tenure and purpose</li>
            <li><b className="text-navy-900">Stage changes:</b> the deal ID and the new stage</li>
          </ul>
          <p className="mt-4 flex gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-900"><ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />Never sent: chat messages, BVNs, card numbers, PINs or documents. Only applications made on the website are synced; demo data stays out of the CRM.</p>
        </Card>
        <Card className="overflow-hidden text-sm">
          <h2 className="p-5 pb-3 font-semibold text-navy-900">Stages: Fenwa → Zoho deal stage</h2>
          <table className="w-full text-left">
            <thead className="border-y border-line text-xs uppercase tracking-wider text-muted"><tr><th scope="col" className="px-5 py-2">Fenwa</th><th scope="col" className="px-5 py-2">Zoho</th></tr></thead>
            <tbody className="divide-y divide-line">
              {Object.entries(STAGES).map(([k, l]) => <tr key={k}><td className="px-5 py-2 text-navy-900">{l}</td><td className="px-5 py-2 text-muted">{map[k]}</td></tr>)}
            </tbody>
          </table>
        </Card>
      </div>

      {queue.length > 0 && (
        <Card className="overflow-x-auto">
          <h2 className="p-5 pb-3 text-sm font-semibold text-navy-900">In the queue</h2>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-y border-line text-xs uppercase tracking-wider text-muted"><tr><th scope="col" className="px-5 py-2">Application</th><th scope="col" className="px-5 py-2">Event</th><th scope="col" className="px-5 py-2">Tries</th><th scope="col" className="px-5 py-2">Next try</th><th scope="col" className="px-5 py-2">Last error</th></tr></thead>
            <tbody className="divide-y divide-line">
              {queue.map(({ job, ref }) => (
                <tr key={job.id}>
                  <td className="px-5 py-2 font-semibold tabular text-navy-800">{ref ?? "—"}</td>
                  <td className="px-5 py-2 text-muted">{job.event === "application.created" ? "Create contact + deal" : "Update stage"}</td>
                  <td className="px-5 py-2 tabular">{job.attempts}/5</td>
                  <td className="px-5 py-2 text-muted">{job.status === "failed" ? "Stopped: press Retry" : lagosDateTime(job.nextAt)}</td>
                  <td className="max-w-xs truncate px-5 py-2 text-xs text-red-700">{job.lastError ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <h2 className="p-5 pb-3 text-sm font-semibold text-navy-900">Sync log <span className="font-normal text-muted">· every call to Make, newest first</span></h2>
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-y border-line text-xs uppercase tracking-wider text-muted"><tr><th scope="col" className="px-5 py-2">When</th><th scope="col" className="px-5 py-2">Application</th><th scope="col" className="px-5 py-2">What happened</th><th scope="col" className="px-5 py-2">Result</th><th scope="col" className="px-5 py-2">Time</th></tr></thead>
          <tbody className="divide-y divide-line align-top">
            {log.map((r) => {
              const st = STATUS[r.status];
              return (
                <tr key={r.id}>
                  <td className="whitespace-nowrap px-5 py-2.5 text-xs text-muted">{lagosDateTime(r.at)}</td>
                  <td className="px-5 py-2.5 font-semibold tabular text-navy-800">{r.refId ?? "—"}</td>
                  <td className="px-5 py-2.5 text-navy-900">{r.summary}{r.error && <p className="mt-0.5 text-xs text-red-700">{r.error}</p>}</td>
                  <td className={`px-5 py-2.5 ${st.tone}`}><span className="inline-flex items-center gap-1.5 text-xs font-semibold"><st.icon className="size-4" aria-hidden />{st.label}</span></td>
                  <td className="px-5 py-2.5 tabular text-xs text-muted">{r.ms ? `${(r.ms / 1000).toFixed(1)}s` : "—"}</td>
                </tr>
              );
            })}
            {log.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">Nothing sent yet. Apply on the <Link href="/apply" className="font-semibold text-navy-700 underline">website</Link> to see the first sync.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
