import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpenText, Bot, CheckCircle2, Circle, EyeOff, ShieldAlert, UserRound } from "lucide-react";
import { getConversation } from "@/lib/console-data";
import { ActionPill, Card, ChannelIcon, IntentPill } from "@/components/console/ui";
import { CHANNELS, RULES, STAGES } from "@/lib/labels";
import { itemLabel, productBySlug } from "@/lib/defaults";
import { lagosDateTime, naira } from "@/lib/format";
import { StageMover } from "@/components/console/CrmControls";
import { zohoDealLink } from "@/lib/crm/sync";

export const dynamic = "force-dynamic";

export default async function Conversation({ params }: { params: Promise<{ id: string }> }) {
  const d = await getConversation(Number((await params).id));
  if (!d) notFound();
  const { conv, contact, messages, runs, app, officer } = d;
  const run = runs[0];
  const fields = run ? (JSON.parse(run.fields) as Record<string, string | number>) : {};
  const missing = run ? (JSON.parse(run.missing) as string[]) : [];
  const rules = run ? (JSON.parse(run.rulesFired) as string[]) : [];
  const sources = run ? (JSON.parse(run.sources) as { id: string; title: string; heading: string; score: number }[]) : [];
  const checklist = app ? (JSON.parse(app.checklist) as Record<string, boolean>) : null;
  const product = app ? productBySlug(app.product) : null;

  return (
    <div className="space-y-5">
      <Link href="/console" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700"><ArrowLeft className="size-4" aria-hidden /> Inbox</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-3xl font-bold text-navy-900">{contact.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <ChannelIcon channel={conv.channel} /> {CHANNELS[conv.channel]} · {contact.businessName ?? "No business name"}{contact.businessType ? ` · ${contact.businessType}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2"><IntentPill intent={conv.intent} /><ActionPill action={conv.action} /></div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* Thread */}
        <Card className="p-4 md:p-6">
          <h2 className="sr-only">Messages</h2>
          <ol className="space-y-4">
            {messages.map((m) => {
              const out = m.direction === "out";
              const held = m.status === "held";
              return (
                <li key={m.id} className={`flex ${out ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${held ? "border-2 border-dashed border-marigold-500 bg-marigold-50" : out ? "bg-navy-800 text-white" : "bg-navy-50 text-ink"}`}>
                    <p className={`mb-1 flex items-center gap-1.5 text-[11px] font-semibold ${out && !held ? "text-navy-200" : "text-muted"}`}>
                      {out ? (m.author === "ada" ? <><Bot className="size-3.5" aria-hidden /> Ada</> : <><UserRound className="size-3.5" aria-hidden /> {m.author}</>) : contact.name.split(" ")[0]}
                      <span aria-hidden>·</span><time dateTime={m.at}>{lagosDateTime(m.at)}</time>
                      {held && <span className="ml-1 rounded-full bg-marigold-500 px-2 text-[10px] text-navy-950">Draft held for an officer</span>}
                    </p>
                    <p className="whitespace-pre-line">{m.body}</p>
                    {m.hasHiddenData && <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-700"><EyeOff className="size-3.5" aria-hidden /> Sensitive data was hidden before saving</p>}
                  </div>
                </li>
              );
            })}
          </ol>
          {conv.action === "approve" && <p className="mt-6 rounded-xl bg-marigold-100 p-3 text-sm text-marigold-900">Approve, edit or reject Ada's draft from the <strong>Approvals</strong> page (stage 6).</p>}
        </Card>

        {/* Side panel */}
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="bg-navy-900 p-5 text-white">
              <p className="flex items-center gap-2 text-sm font-semibold"><Bot className="size-4 text-marigold-400" aria-hidden /> Ada's decision</p>
              {run ? (
                <>
                  <div className="mt-3 flex items-end justify-between">
                    <p className="display text-2xl font-bold">{run.action === "send" ? "Sent" : run.action === "approve" ? "Held for officer" : run.action === "escalate" ? "Escalated" : "Marked spam"}</p>
                    <p className="text-right text-xs text-navy-200">{Math.round(run.confidence * 100)}% sure<br />{run.language === "pcm" ? "Pidgin" : "English"} · {run.sentiment}</p>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-marigold-400" style={{ width: `${run.confidence * 100}%` }} /></div>
                </>
              ) : <p className="mt-2 text-sm text-navy-200">Not read yet. Ada starts reading messages in stage 2.</p>}
            </div>
            {run && (
              <div className="space-y-4 p-5 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Rules that fired</p>
                  <ul className="mt-2 space-y-1.5">{rules.map((r) => <li key={r} className="flex items-start gap-2 text-navy-900"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-navy-500" aria-hidden />{RULES[r] ?? r}</li>)}</ul>
                </div>
                {sources.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Answered from</p>
                    <ul className="mt-2 space-y-1.5">{sources.map((x) => <li key={x.id} className="flex items-start gap-2 text-navy-900"><BookOpenText className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />{x.title} – {x.heading} <span className="text-muted">({Math.round(x.score * 100)}%)</span></li>)}</ul>
                  </div>
                )}
                {Object.keys(fields).length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Details Ada pulled out</p>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                      {Object.entries(fields).map(([k, v]) => <Fragment key={k}><dt className="text-muted">{k.replace(/_/g, " ").replace("ngn", "")}</dt><dd className="font-medium text-navy-900">{k === "amount_ngn" ? naira(Number(v)) : String(v)}</dd></Fragment>)}
                    </dl>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Readiness</p>
                  <p className="mt-1"><span className="display text-xl font-bold text-navy-900">{run.readiness}</span><span className="text-muted">/100 · {run.readinessReason}</span></p>
                </div>
                <p className="border-t border-line pt-3 text-xs text-muted">{run.model} · {run.tokens} tokens · {(run.ms / 1000).toFixed(1)}s{run.templateUsed ? ` · template ${run.templateUsed}` : ""}</p>
              </div>
            )}
          </Card>

          {app && checklist && (
            <Card className="p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-semibold text-navy-900">Application {app.ref}</h2>
                <span className="text-xs font-semibold text-navy-600">{STAGES[app.stage]}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{product?.name} · {naira(app.amount)} · {app.tenureMonths} months</p>
              <p className="mt-2 text-sm text-navy-900">{app.purpose}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {Object.entries(checklist).map(([k, ok]) => (
                  <li key={k} className="flex items-center gap-2">
                    {ok ? <CheckCircle2 className="size-4 text-emerald-600" aria-label="Received" /> : <Circle className="size-4 text-navy-300" aria-label="Missing" />}
                    <span className={ok ? "text-navy-900" : "text-muted"}>{itemLabel(k)}</span>
                    {!ok && missing.includes(k) && <span className="ml-auto text-[11px] font-semibold text-marigold-800">Asked for</span>}
                  </li>
                ))}
              </ul>
              <StageMover applicationId={app.id} stage={app.stage} />
            </Card>
          )}

          <Card className="p-5 text-sm">
            <div className="flex items-baseline justify-between"><h2 className="font-semibold text-navy-900">Contact and CRM</h2><Link href="/console/integrations" className="text-xs font-semibold text-navy-600 underline-offset-2 hover:underline">Sync log</Link></div>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
              <dt className="text-muted">Phone</dt><dd className="text-navy-900">{contact.phone ?? "—"}</dd>
              <dt className="text-muted">Email</dt><dd className="truncate text-navy-900">{contact.email ?? "—"}</dd>
              <dt className="text-muted">Officer</dt><dd className="text-navy-900">{officer?.name ?? "Unassigned"}</dd>
              <dt className="text-muted">Zoho contact</dt><dd className="truncate tabular text-navy-900">{contact.zohoContactId ?? <span className="text-muted">{contact.origin === "demo" ? "Demo data: not synced" : "Not synced yet"}</span>}</dd>
              <dt className="text-muted">Zoho deal</dt><dd className="truncate tabular text-navy-900">{app?.zohoDealId ? (zohoDealLink(app.zohoDealId) ? <a href={zohoDealLink(app.zohoDealId)!} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-700 underline">{app.zohoDealId}<span className="sr-only"> (opens Zoho in a new tab)</span></a> : app.zohoDealId) : <span className="text-muted">{!app ? "No application" : contact.origin === "demo" ? "Demo data: not synced" : "Not synced yet"}</span>}</dd>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
