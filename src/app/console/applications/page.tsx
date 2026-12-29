import Link from "next/link";
import { getApplications, getStageCounts } from "@/lib/console-data";
import { PageTitle } from "@/components/console/ui";
import { STAGES } from "@/lib/labels";
import { productBySlug } from "@/lib/defaults";
import { ago, naira, nairaShort } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };
const ORDER = ["new", "docs", "review", "offer", "disbursed", "declined"];

export default async function Applications({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const { stage } = await searchParams;
  const [rows, counts] = await Promise.all([getApplications(ORDER.includes(stage ?? "") ? stage : undefined), getStageCounts()]);
  const c = (k: string) => counts.find((x) => x.stage === k);

  return (
    <div className="space-y-6">
      <PageTitle title="Applications" sub="Every loan application, its stage and how complete it is. Live applications sync to Zoho CRM through Make; demo ones stay here." />
      <nav aria-label="Stages" className="grid grid-cols-2 gap-3 md:grid-cols-6">
        {ORDER.map((k, i) => {
          const on = stage === k;
          return (
            <Link key={k} href={on ? "/console/applications" : `/console/applications?stage=${k}`} aria-current={on ? "true" : undefined}
              className={`rounded-2xl border p-4 transition ${on ? "border-navy-800 bg-navy-800 text-white" : "border-line bg-white hover:border-navy-300"}`}>
              <p className={`text-[11px] font-semibold uppercase tracking-wider ${on ? "text-marigold-400" : "text-muted"}`}>{i + 1}. {STAGES[k]}</p>
              <p className="display mt-2 text-3xl font-bold tabular">{c(k)?.n ?? 0}</p>
              <p className={`text-xs ${on ? "text-navy-200" : "text-muted"}`}>{c(k)?.amount ? nairaShort(c(k)!.amount) : "₦0"}</p>
            </Link>
          );
        })}
      </nav>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white" role="region" aria-label="Applications table" tabIndex={0}>
        <table className="w-full min-w-[840px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
            <tr><th scope="col" className="p-4">Ref</th><th scope="col" className="p-4">Customer</th><th scope="col" className="p-4">Loan</th><th scope="col" className="p-4">Amount</th><th scope="col" className="p-4">Documents</th><th scope="col" className="p-4">Stage</th><th scope="col" className="p-4">Zoho</th><th scope="col" className="p-4">Updated</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-navy-50/40">
                <td className="p-4"><Link href={`/console/c/${r.conversationId}`} className="tabular font-semibold text-navy-700 underline-offset-2 hover:underline">{r.ref}</Link></td>
                <td className="p-4"><p className="font-medium text-navy-900">{r.name}</p><p className="text-xs text-muted">{r.business}</p></td>
                <td className="p-4">{productBySlug(r.product)?.name}<p className="text-xs text-muted">{r.tenure} months</p></td>
                <td className="tabular p-4 font-medium">{naira(r.amount)}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-navy-100"><div className={`h-full ${r.done === r.total ? "bg-emerald-500" : "bg-marigold-500"}`} style={{ width: `${(100 * r.done) / r.total}%` }} /></div>
                    <span className="tabular text-xs text-muted">{r.done}/{r.total}</span>
                  </div>
                </td>
                <td className="p-4 text-navy-800">{STAGES[r.stage]}</td>
                <td className="p-4 text-xs">{r.zohoDealId ? <span className="font-semibold text-emerald-700">Synced</span> : r.origin === "live" ? <span className="font-semibold text-marigold-800">Pending</span> : <span className="text-muted">Demo</span>}</td>
                <td className="p-4 text-muted">{ago(r.updatedAt)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-muted">No applications at this stage.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
