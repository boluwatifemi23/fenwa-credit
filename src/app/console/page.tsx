import Link from "next/link";
import { Search } from "lucide-react";
import { getInbox, getOfficers, getStats } from "@/lib/console-data";
import { ActionPill, ChannelIcon, IntentPill, PageTitle, Readiness } from "@/components/console/ui";
import { ago, naira } from "@/lib/format";
import { RunUnread } from "@/components/console/RunUnread";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inbox" };

const FILTERS: { key: string; label: string; options: [string, string][] }[] = [
  { key: "channel", label: "Channel", options: [["", "All"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["web", "Website"]] },
  { key: "action", label: "Ada's action", options: [["", "All"], ["approve", "Needs officer"], ["escalate", "Escalated"], ["send", "Sent by Ada"], ["unread", "Waiting for Ada"], ["spam", "Spam"]] },
  { key: "status", label: "Status", options: [["", "All"], ["open", "Open"], ["waiting", "Waiting"], ["closed", "Closed"]] },
];

export default async function Inbox({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [rows, stats, officers] = await Promise.all([getInbox(sp), getStats(), getOfficers()]);
  const officerName = (id: string | null) => officers.find((o) => o.id === id)?.name.split(" ")[0] ?? "Unassigned";
  const href = (k: string, v: string) => {
    const q = new URLSearchParams(Object.entries({ ...sp, [k]: v }).filter(([, x]) => x) as [string, string][]);
    return `/console${q.size ? `?${q}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <PageTitle title="Inbox" sub="Website, WhatsApp and email in one place. Ada reads each message first; officers see what needs them."><RunUnread count={Number(stats.unread ?? 0)} /></PageTitle>

      <section aria-label="Today at a glance" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Open conversations", stats.open, "bg-white"],
          ["Need an officer", stats.needsOfficer, "bg-marigold-100"],
          ["Escalated", stats.escalated, "bg-red-50"],
          ["Handled by Ada alone", `${stats.handledAlone}%`, "bg-navy-900 text-white"],
          ["Applications this week", stats.appsThisWeek, "bg-white"],
        ].map(([l, v, c]) => (
          <div key={l as string} className={`rounded-2xl border border-line p-4 ${c}`}>
            <p className="display text-3xl font-bold tabular">{v as string}</p>
            <p className={`mt-1 text-xs ${(c as string).includes("navy-900") ? "text-navy-200" : "text-muted"}`}>{l as string}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-white p-3">
        {FILTERS.map((f) => (
          <div key={f.key} className="flex flex-wrap items-center gap-1.5" role="group" aria-label={f.label}>
            <span className="mr-1 text-xs font-semibold text-muted">{f.label}</span>
            {f.options.map(([v, l]) => {
              const on = (sp[f.key] ?? "") === v;
              return <Link key={v} href={href(f.key, v)} aria-current={on ? "true" : undefined} className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-navy-800 text-white" : "text-navy-800 hover:bg-navy-50"}`}>{l}</Link>;
            })}
          </div>
        ))}
        <form className="ml-auto flex items-center gap-2" action="/console">
          {Object.entries(sp).filter(([k, v]) => k !== "q" && v).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <label htmlFor="q" className="sr-only">Search by name</label>
          <div className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5">
            <Search className="size-4 text-muted" aria-hidden />
            <input id="q" name="q" defaultValue={sp.q} placeholder="Search name" className="w-32 bg-transparent text-sm outline-none" />
          </div>
        </form>
      </div>

      <section aria-label="Conversations" className="overflow-hidden rounded-2xl border border-line bg-white">
        {rows.length === 0 && <p className="p-10 text-center text-muted">No conversations match these filters.</p>}
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/console/c/${r.id}`} className="grid gap-3 p-4 transition hover:bg-navy-50/50 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] md:items-center">
                <div className="flex min-w-0 gap-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${r.action === "escalate" ? "bg-red-100 text-red-700" : r.action === "approve" ? "bg-marigold-100 text-marigold-900" : "bg-navy-50 text-navy-700"}`}>
                    <ChannelIcon channel={r.channel} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-navy-900">
                      {r.name}
                      {r.origin === "live" && <span className="rounded-full bg-emerald-50 px-2 text-[10px] font-bold uppercase text-emerald-700">New from site</span>}
                      {r.status === "closed" && <span className="rounded-full bg-zinc-100 px-2 text-[10px] font-semibold text-zinc-700">Closed</span>}
                    </p>
                    <p className="truncate text-sm text-muted">{r.last?.direction === "out" && <span className="font-medium text-navy-600">Ada: </span>}{r.last?.body.replace(/\n/g, " ")}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <IntentPill intent={r.intent} />
                  <ActionPill action={r.action} />
                  {r.app && <span className="tabular text-xs text-muted">{r.app.ref} · {naira(r.app.amount)}</span>}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted md:justify-end">
                  {r.run && <Readiness value={r.run.readiness} />}
                  <span className="w-16">{officerName(r.officerId)}</span>
                  <time dateTime={r.lastMessageAt} className="w-14 text-right">{ago(r.lastMessageAt)}</time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
