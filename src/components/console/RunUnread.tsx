"use client";
import { useTransition } from "react";
import { Bot, Loader2 } from "lucide-react";
import { runUnread } from "@/lib/agent-actions";

export function RunUnread({ count }: { count: number }) {
  const [pending, start] = useTransition();
  if (!count) return null;
  return (
    <button onClick={() => start(async () => { await runUnread(); })} disabled={pending}
      className="inline-flex items-center gap-2 rounded-full bg-marigold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-marigold-400 disabled:opacity-70">
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Bot className="size-4" aria-hidden />}
      Let Ada read {count} new {count === 1 ? "message" : "messages"}
    </button>
  );
}
