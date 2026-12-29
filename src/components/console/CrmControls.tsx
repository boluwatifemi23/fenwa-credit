"use client";
import { useId, useState, useTransition } from "react";
import { FlaskConical, Loader2, RefreshCw } from "lucide-react";
import { moveStage, retryQueue, sendTest } from "@/lib/crm-actions";
import { STAGES } from "@/lib/labels";

export function StageMover({ applicationId, stage }: { applicationId: number; stage: string }) {
  const id = useId();
  const [value, setValue] = useState(stage);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="mt-4 border-t border-line pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await moveStage(applicationId, value);
          setMsg("error" in r && r.error ? { ok: false, text: r.error } : { ok: true, text: r.message ?? "Done" });
        });
      }}
    >
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-muted">Move to stage</label>
      <div className="mt-1.5 flex gap-2">
        <select id={id} value={value} onChange={(e) => setValue(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy-900">
          {Object.entries(STAGES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button type="submit" disabled={pending || value === stage}
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}Move
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-4 text-xs ${msg?.ok === false ? "text-red-700" : "text-muted"}`}>{msg?.text}</p>
    </form>
  );
}

export function IntegrationButtons({ connected, queued }: { connected: boolean; queued: number }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [which, setWhich] = useState<"test" | "retry" | null>(null);
  const run = (w: "test" | "retry") => {
    setWhich(w);
    start(async () => {
      const r = w === "test" ? await sendTest() : await retryQueue();
      setMsg({ ok: "ok" in r ? r.ok !== false : true, text: r.message });
    });
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => run("test")} disabled={!connected || pending}
          className="inline-flex items-center gap-2 rounded-full bg-marigold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-marigold-400 disabled:opacity-50">
          {pending && which === "test" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FlaskConical className="size-4" aria-hidden />}Send a test event
        </button>
        <button onClick={() => run("retry")} disabled={!connected || pending || queued === 0}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy-800 ring-1 ring-line hover:bg-navy-50 disabled:opacity-50">
          {pending && which === "retry" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}Retry queue{queued ? ` (${queued})` : ""}
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-sm ${msg?.ok === false ? "text-red-700" : "text-navy-800"}`}>{msg?.text}</p>
    </div>
  );
}
