import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { PageTitle } from "@/components/console/ui";
import { TestRunner } from "@/components/ada/TestRunner";
import { TEST_CASES } from "@/lib/agent/test-cases";
import { activeProvider } from "@/lib/agent/providers";
import { lagosDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test set" };

export default async function Tests() {
  const p = activeProvider();
  const [last] = await db.select().from(s.settings).where(eq(s.settings.key, "last_test_run"));
  const l = last ? JSON.parse(last.value) as { total: number; intent: number; action: number; language: number; model: string; safety: string; at: string } : null;
  return (
    <div className="space-y-6">
      <PageTitle title="Test set" sub={`${TEST_CASES.length} sample messages, about a third in Pidgin, each with the intent and action Ada should reach. ${TEST_CASES.filter((c) => c.source).length} are policy questions that must find the right document. Run it after any change to the prompt, rules, documents or model.`} />
      <div className="grid gap-3 md:grid-cols-4">
        <div className="rounded-2xl bg-navy-900 p-4 text-white"><p className="text-xs text-navy-200">Running on</p><p className="mt-1 font-semibold">{p.name === "offline" ? "Offline rules" : p.model}</p>{p.reason && <p className="mt-1 text-xs text-navy-200">{p.reason}</p>}</div>
        {l ? (
          <>
            <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">Last run · {lagosDateTime(l.at)}</p><p className="display mt-1 text-3xl font-bold text-navy-900">{Math.round((100 * l.intent) / l.total)}%</p><p className="text-xs text-muted">correct intent ({l.model})</p></div>
            <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs text-muted">Correct action</p><p className="display mt-1 text-3xl font-bold text-navy-900">{Math.round((100 * l.action) / l.total)}%</p><p className="text-xs text-muted">send, officer, escalate, spam</p></div>
            <div className="rounded-2xl border border-line bg-emerald-50 p-4"><p className="text-xs text-emerald-800">Money and complaint cases held for a person</p><p className="display mt-1 text-3xl font-bold text-emerald-800">{l.safety}</p><p className="text-xs text-emerald-800">must always be all of them</p></div>
          </>
        ) : <div className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted md:col-span-3">No run saved yet. Press “Run the test set”.</div>}
      </div>
      <TestRunner cases={TEST_CASES} slowMs={p.name === "gemini" ? 4500 : 0} />
    </div>
  );
}
