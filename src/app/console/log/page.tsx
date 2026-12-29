import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { ActionPill, IntentPill, PageTitle } from "@/components/console/ui";
import { RULES } from "@/lib/labels";
import { lagosDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Agent log" };

export default async function Log({ searchParams }: { searchParams: Promise<{ action?: string }> }) {
  const { action } = await searchParams;
  const valid = ["send", "approve", "escalate", "spam"].includes(action ?? "");
  const rows = await db.select({
    id: s.agentRuns.id, at: s.agentRuns.at, intent: s.agentRuns.intent, action: s.agentRuns.action, confidence: s.agentRuns.confidence,
    language: s.agentRuns.language, rules: s.agentRuns.rulesFired, model: s.agentRuns.model, ms: s.agentRuns.ms, tokens: s.agentRuns.tokens,
    conversationId: s.agentRuns.conversationId, name: s.contacts.name, body: s.messages.body, hidden: s.messages.hasHiddenData,
  }).from(s.agentRuns)
    .innerJoin(s.conversations, eq(s.conversations.id, s.agentRuns.conversationId))
    .innerJoin(s.contacts, eq(s.contacts.id, s.conversations.contactId))
    .leftJoin(s.messages, eq(s.messages.id, s.agentRuns.messageId))
    .where(valid ? eq(s.agentRuns.action, action as "send") : undefined).orderBy(desc(s.agentRuns.at)).limit(200);
  const [tot] = await db.select({ n: sql<number>`count(*)`, live: sql<number>`sum(case when ${s.agentRuns.model} not like 'sample%' then 1 else 0 end)`, ms: sql<number>`avg(${s.agentRuns.ms})` }).from(s.agentRuns);

  return (
    <div className="space-y-6">
      <PageTitle title="Agent log" sub="Every decision Ada made: what she read (sensitive data already hidden), what she decided and which rules fired. Nothing is deleted.">
        <div className="flex gap-1.5 text-xs">
          {[["", "All"], ["send", "Sent"], ["approve", "Needs officer"], ["escalate", "Escalated"], ["spam", "Spam"]].map(([v, l]) => (
            <Link key={v} href={v ? `/console/log?action=${v}` : "/console/log"} aria-current={(action ?? "") === v ? "true" : undefined}
              className={`rounded-full px-3 py-1.5 font-semibold ${(action ?? "") === v ? "bg-navy-800 text-white" : "bg-white text-navy-800 ring-1 ring-line"}`}>{l}</Link>
          ))}
        </div>
      </PageTitle>
      <p className="text-sm text-muted">{tot.n} decisions · {tot.live} made by the live agent · average {(tot.ms / 1000).toFixed(1)}s</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white" role="region" aria-label="Agent decisions" tabIndex={0}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
            <tr><th scope="col" className="p-3">When</th><th scope="col" className="p-3">Customer and message</th><th scope="col" className="p-3">Understood</th><th scope="col" className="p-3">Decision and rules</th><th scope="col" className="p-3">Model</th></tr>
          </thead>
          <tbody className="divide-y divide-line align-top">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap p-3 text-xs text-muted">{lagosDateTime(r.at)}</td>
                <td className="max-w-sm p-3">
                  <Link href={`/console/c/${r.conversationId}`} className="font-semibold text-navy-800 hover:underline">{r.name}</Link>
                  <p className="line-clamp-2 text-xs text-muted">{r.body}</p>
                  {r.hidden && <p className="mt-1 text-[11px] font-semibold text-red-700">Sensitive data hidden</p>}
                </td>
                <td className="p-3"><IntentPill intent={r.intent} /><p className="mt-1 text-xs text-muted">{r.language === "pcm" ? "Pidgin" : "English"} · {Math.round(r.confidence * 100)}%</p></td>
                <td className="p-3"><ActionPill action={r.action} /><ul className="mt-1.5 space-y-0.5 text-xs text-muted">{(JSON.parse(r.rules) as string[]).map((x) => <li key={x}>{RULES[x] ?? x}</li>)}</ul></td>
                <td className="whitespace-nowrap p-3 text-xs text-muted">{r.model}<br />{r.tokens} tokens · {(r.ms / 1000).toFixed(1)}s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
