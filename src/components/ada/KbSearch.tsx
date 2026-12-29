"use client";
import { useState, useTransition } from "react";
import { Loader2, Search } from "lucide-react";
import { searchKnowledge } from "@/lib/agent-actions";

type R = NonNullable<Awaited<ReturnType<typeof searchKnowledge>>>;

export function KbSearch() {
  const [q, setQ] = useState("Can I pay off my loan early?");
  const [r, setR] = useState<R | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <form onSubmit={(e) => { e.preventDefault(); start(async () => setR(await searchKnowledge(q))); }} className="flex flex-wrap gap-2">
        <label htmlFor="kbq" className="sr-only">Ask a question</label>
        <input id="kbq" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-navy-500" />
        <button className="inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white">{pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />}Search</button>
      </form>
      <div aria-live="polite">
        {r && (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-muted">{r.method === "embeddings" ? `Meaning search with ${r.model}` : "Keyword search (BM25). Add GEMINI_API_KEY and run npm run kb:build for meaning search."} · passages below the line would not be used.</p>
            {r.hits.map((h) => (
              <div key={h.id} className={`rounded-xl border p-3 text-sm ${h.relevant ? "border-emerald-300 bg-emerald-50/50" : "border-line opacity-70"}`}>
                <p className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-navy-900">{h.title} – {h.heading}</span><span className="tabular text-xs font-semibold">{Math.round(h.score * 100)}% {h.relevant ? "· would be used" : "· too weak"}</span></p>
                <p className="mt-1 text-muted">{h.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
