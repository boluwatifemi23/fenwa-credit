import Link from "next/link";
import { ChartNoAxesColumn, UserRoundCheck } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { NavLink } from "./NavLink";

const LIVE = [
  { href: "/console", label: "Inbox", icon: "inbox" as const },
  { href: "/console/applications", label: "Applications", icon: "applications" as const },
  { href: "/console/try", label: "Try Ada", icon: "try" as const },
  { href: "/console/knowledge", label: "Knowledge base", icon: "kb" as const },
  { href: "/console/log", label: "Agent log", icon: "log" as const },
  { href: "/console/tests", label: "Test set", icon: "tests" as const },
  { href: "/console/integrations", label: "Integrations", icon: "integrations" as const },
  { href: "/console/settings", label: "Settings", icon: "settings" as const },
];
const NEXT = [
  { label: "Approvals", icon: UserRoundCheck, stage: 6 },
  { label: "Metrics", icon: ChartNoAxesColumn, stage: 6 },
];

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside aria-label="Sidebar" className="border-b border-line bg-white lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 p-4 lg:block lg:p-5">
          <Logo href="/console" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted lg:mt-1 lg:pl-12">Ops console</p>
        </div>
        <nav aria-label="Console" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:px-3">
          {LIVE.map((n) => <NavLink key={n.href} {...n} />)}
          <p className="hidden px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-muted lg:block">Coming in the next stages</p>
          {NEXT.map(({ label, icon: Icon, stage }) => (
            <span key={label} className="hidden items-center gap-3 rounded-xl px-3 py-2 text-sm text-navy-300 lg:flex" aria-disabled>
              <Icon className="size-4" aria-hidden />{label}<span className="ml-auto rounded-full bg-navy-50 px-2 text-[10px] font-semibold text-navy-500">Stage {stage}</span>
            </span>
          ))}
        </nav>
        <div className="hidden p-5 lg:absolute lg:bottom-0 lg:block">
          <Link href="/" className="text-xs font-semibold text-navy-600 underline underline-offset-2">← Public website</Link>
          <p className="mt-2 text-[11px] leading-snug text-muted">Demo data. Every person and number is fictional.</p>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
