import { db, schema as s } from "@/db";
import { Card, PageTitle } from "@/components/console/ui";
import { KbSearch } from "@/components/ada/KbSearch";
import { DOCS } from "@/lib/knowledge/docs";
import { EMBED_MODEL, MIN_SCORE } from "@/lib/knowledge";

export const dynamic = "force-dynamic";
export const metadata = { title: "Knowledge base" };

export default async function Knowledge() {
  const rows = await db.select().from(s.kbChunks);
  const embedded = rows.length > 0 && rows.every((r) => r.embedding);
  return (
    <div className="space-y-6">
      <PageTitle title="Knowledge base" sub="The only facts Ada may use to answer policy questions. Before every reply she looks up the closest passages (RAG); if nothing matches well enough, a person answers instead." />
      <div className="grid gap-3 md:grid-cols-4">
        <div className="rounded-2xl bg-navy-900 p-4 text-white"><p className="text-xs text-navy-200">Search</p><p className="mt-1 font-semibold">{embedded ? `Meaning (${EMBED_MODEL})` : "Keywords (BM25)"}</p></div>
        <div className="rounded-2xl border border-line bg-white p-4"><p className="display text-3xl font-bold text-navy-900">{DOCS.length}</p><p className="text-xs text-muted">documents</p></div>
        <div className="rounded-2xl border border-line bg-white p-4"><p className="display text-3xl font-bold text-navy-900">{rows.length}</p><p className="text-xs text-muted">passages{embedded ? ", each with a 768-number embedding" : ""}</p></div>
        <div className="rounded-2xl border border-line bg-white p-4"><p className="display text-3xl font-bold text-navy-900">{Math.round((embedded ? MIN_SCORE.embeddings : MIN_SCORE.keywords) * 100)}%</p><p className="text-xs text-muted">minimum match to be used</p></div>
      </div>
      <section aria-labelledby="try"><h2 id="try" className="mb-3 font-semibold text-navy-900">Test a question</h2><KbSearch /></section>
      <section aria-labelledby="docs">
        <h2 id="docs" className="mb-3 font-semibold text-navy-900">Documents</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {DOCS.map((d) => {
            const parts = rows.filter((r) => r.doc === d.slug);
            return (
              <Card key={d.slug} className="p-5">
                <p className="flex items-center justify-between gap-2"><span className="display text-lg font-bold text-navy-900">{d.title}</span><code className="rounded bg-navy-50 px-2 py-0.5 text-xs text-navy-700">{d.slug}</code></p>
                <ul className="mt-3 space-y-1 text-sm text-navy-800">{parts.map((p) => <li key={p.id} className="flex justify-between gap-3"><span>{p.heading}</span><span className="text-xs text-muted">{p.text.split(" ").length} words</span></li>)}</ul>
              </Card>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">Edit <code>src/lib/knowledge/docs.ts</code>, then run <code>npm run kb:build</code> to rebuild the passages and embeddings.</p>
      </section>
    </div>
  );
}
