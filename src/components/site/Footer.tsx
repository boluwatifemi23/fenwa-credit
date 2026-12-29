import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-950 text-navy-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Working capital for Lagos traders and small businesses. A demo built by Aguedu Uchechukwu Gloria to show an AI operations agent with a person in charge of every decision.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Fenwa</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/loans" className="hover:text-white">Loans and calculator</Link></li>
            <li><Link href="/apply" className="hover:text-white">Apply</Link></li>
            <li><Link href="/console" className="hover:text-white">Ops console</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Your safety</p>
          <p className="mt-3 leading-relaxed">We will never ask for your PIN, OTP or card number. Your BVN is checked only on our secure page, never in chat.</p>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-navy-300">All names, numbers and businesses are fictional demo data.</div>
    </footer>
  );
}
