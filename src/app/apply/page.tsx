import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ApplyForm } from "@/components/site/ApplyForm";

export const metadata: Metadata = { title: "Apply" };

export default async function Apply({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  return (
    <>
      <Header />
      <main id="main" className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1fr_340px]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-marigold-800">Apply</p>
          <h1 className="display mt-2 text-5xl font-bold text-navy-900">Three minutes, then Ada takes it from here.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">After you send this, Ada replies with your reference and exactly which documents are still needed.</p>
          <div className="mt-10"><ApplyForm initial={{ product: sp.product, amount: sp.amount, months: sp.months }} /></div>
        </div>
        <aside className="h-fit space-y-4 lg:sticky lg:top-32">
          <div className="rounded-3xl bg-navy-900 p-6 text-white">
            <p className="display text-2xl font-bold">What happens next</p>
            <ol className="mt-5 space-y-4 text-sm text-navy-100">
              {["Ada replies with your reference and the documents you still need.", "You send them on WhatsApp or email. Ada ticks each one off.", "A loan officer reviews within 1 working day.", "If approved, money is usually paid within 48 hours."].map((t, i) => (
                <li key={t} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-marigold-500 text-xs font-bold text-navy-950">{i + 1}</span>{t}</li>
              ))}
            </ol>
          </div>
        </aside>
      </main>
      <Footer />
    </>
  );
}
