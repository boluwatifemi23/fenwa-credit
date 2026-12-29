import { Globe, Mail, MessageCircle } from "lucide-react";
import { ACTIONS, INTENTS } from "@/lib/labels";

export function ChannelIcon({ channel, className = "size-4" }: { channel: string; className?: string }) {
  const Icon = channel === "whatsapp" ? MessageCircle : channel === "email" ? Mail : Globe;
  const label = channel === "whatsapp" ? "WhatsApp" : channel === "email" ? "Email" : "Website";
  return <Icon className={className} aria-label={label} role="img" />;
}

export function IntentPill({ intent }: { intent: string | null }) {
  if (!intent) return <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-line ring-inset">Not read yet</span>;
  const i = INTENTS[intent] ?? INTENTS.other;
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${i.tone}`}>{i.label}</span>;
}

export function ActionPill({ action }: { action: string | null }) {
  if (!action) return <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700 ring-1 ring-navy-200 ring-inset"><span className="size-1.5 rounded-full bg-navy-400" />Waiting for Ada</span>;
  const a = ACTIONS[action];
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${a.tone}`}><span className={`size-1.5 rounded-full ${a.dot}`} />{a.label}</span>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-white ${className}`}>{children}</div>;
}

export function Readiness({ value }: { value: number }) {
  const tone = value >= 80 ? "bg-emerald-500" : value >= 50 ? "bg-marigold-500" : "bg-navy-300";
  return (
    <div className="flex items-center gap-2" title={`Readiness ${value}%`}>
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-navy-100" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Readiness"><div className={`h-full ${tone}`} style={{ width: `${value}%` }} /></div>
      <span className="tabular text-xs text-muted">{value}</span>
    </div>
  );
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-3xl font-bold text-navy-900">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}
