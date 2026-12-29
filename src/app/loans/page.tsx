import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Calculator } from "@/components/site/Calculator";
import { PRODUCTS, itemLabel } from "@/lib/defaults";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Loans and calculator" };

export default function Loans() {
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-5 py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-marigold-800">Loans</p>
        <h1 className="display mt-2 text-5xl font-bold text-navy-900">See your repayment before you apply.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">No hidden charges: the interest, the one-off fee and the total are all below.</p>
        <div className="mt-10"><Calculator /></div>
        <h2 className="display mt-16 text-3xl font-bold text-navy-900">Compare the loans</h2>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white" tabIndex={0} role="region" aria-label="Loan comparison table">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-navy-50 text-navy-800"><tr><th scope="col" className="p-4">Loan</th><th scope="col" className="p-4">For</th><th scope="col" className="p-4">Amount</th><th scope="col" className="p-4">Months</th><th scope="col" className="p-4">Rate</th><th scope="col" className="p-4">You'll need</th></tr></thead>
            <tbody className="divide-y divide-line">
              {PRODUCTS.map((p) => (
                <tr key={p.slug} className="align-top">
                  <th scope="row" className="p-4 font-semibold text-navy-900">{p.name}</th>
                  <td className="p-4 text-muted">{p.who}</td>
                  <td className="tabular p-4">{naira(p.min)} – {naira(p.max)}</td>
                  <td className="p-4">{p.tenures.join(", ")}</td>
                  <td className="p-4">{(p.monthlyRate * 100).toFixed(1)}% / month + {(p.feeRate * 100).toFixed(1)}% fee</td>
                  <td className="p-4 text-muted">{p.checklist.map(itemLabel).join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}
