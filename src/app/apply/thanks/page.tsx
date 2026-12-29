import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { productBySlug, itemLabel } from "@/lib/defaults";

export const metadata: Metadata = { title: "Application received" };

export default async function Thanks({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { ref = "", product = "" } = await searchParams;
  const p = productBySlug(product);
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 text-center">
        <CheckCircle2 className="mx-auto size-14 text-emerald-600" aria-hidden />
        <h1 className="display mt-5 text-5xl font-bold text-navy-900">Application received.</h1>
        <p className="mt-4 text-lg text-muted">Your reference is <strong className="tabular text-navy-900">{ref}</strong>. Keep it for any message to us.</p>
        {p && (
          <div className="mt-10 rounded-3xl border border-line bg-white p-7 text-left">
            <p className="font-semibold text-navy-900">For {p.name}, please have these ready:</p>
            <ul className="mt-4 space-y-2 text-navy-800">{p.checklist.map((k) => <li key={k} className="flex gap-2"><span className="text-marigold-600">●</span>{itemLabel(k)}</li>)}</ul>
            <p className="mt-5 text-sm text-muted">Send them on WhatsApp or by email, quoting {ref}. The BVN check happens on our secure page, never in chat.</p>
          </div>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/console" className="rounded-full bg-navy-800 px-6 py-3 font-semibold text-white hover:bg-navy-700">See it arrive in the ops console</Link>
          <Link href="/" className="rounded-full border border-line bg-white px-6 py-3 font-semibold text-navy-900">Back home</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
