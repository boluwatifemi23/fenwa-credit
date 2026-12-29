import Link from "next/link";
import { Logo } from "./Logo";
import { DemoBar } from "./DemoBar";

const NAV = [
  { href: "/loans", label: "Loans" },
  { href: "/#ada", label: "How Ada works" },
  { href: "/try-ada", label: "Try Ada" },
  { href: "/#faq", label: "Questions" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40">
      <DemoBar />
      <div className="border-b border-line/80 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-navy-800 md:flex">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="hover:text-navy-500">{n.label}</Link>)}
          </nav>
          <Link href="/apply" className="rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-700">Apply now</Link>
        </div>
      </div>
    </header>
  );
}
