import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { TryAda } from "@/components/ada/TryAda";
import { activeProvider } from "@/lib/agent/providers";

export const metadata: Metadata = { title: "Try Ada" };
export const dynamic = "force-dynamic";

export default function Page() {
  const p = activeProvider();
  return (
    <>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-5 py-14">
        <p className="text-sm font-semibold uppercase tracking-wider text-marigold-800">Try Ada</p>
        <h1 className="display mt-2 max-w-3xl text-5xl font-bold text-navy-900">Send Ada a message and watch every decision she makes.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">Write like a customer, in English or Pidgin. You'll see what she understood, what she would reply, and the safety rules that decided whether a person must check first.</p>
        <p className="mt-3 text-xs font-semibold text-navy-600">Running on: {p.name === "offline" ? "offline rules (no AI key set)" : p.model}</p>
        <div className="mt-10"><TryAda /></div>
      </main>
      <Footer />
    </>
  );
}
