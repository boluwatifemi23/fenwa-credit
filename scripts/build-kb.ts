export {};
/* Re-reads src/lib/knowledge/docs.ts and rebuilds the knowledge base (and embeddings, if GEMINI_API_KEY is set). */
for (const f of [".env.local", ".env"]) { try { process.loadEnvFile(f); } catch {} }
async function main() {
  const { buildKb } = await import("../src/lib/knowledge");
  const r = await buildKb();
  console.log(`${r.chunks} chunks · ${r.embedded ? "embedded" : "keyword search only"}${r.error ? ` · ${r.error}` : ""}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
