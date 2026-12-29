"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, Bot, FileStack, FlaskConical, Inbox, PlugZap, ScrollText, Settings } from "lucide-react";

const ICONS = { inbox: Inbox, applications: FileStack, settings: Settings, try: Bot, log: ScrollText, tests: FlaskConical, kb: BookOpenText, integrations: PlugZap };

export function NavLink({ href, label, icon }: { href: string; label: string; icon: keyof typeof ICONS }) {
  const Icon = ICONS[icon];
  const path = usePathname();
  const active = href === "/console" ? path === "/console" || path.startsWith("/console/c/") : path.startsWith(href);
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-navy-800 text-white" : "text-navy-800 hover:bg-navy-50"}`}>
      <Icon className={`size-4 ${active ? "text-marigold-400" : ""}`} aria-hidden />{label}
    </Link>
  );
}
