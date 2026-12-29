export {};
/* Creates the tables and fills them with demo data. Run any time to reset: npm run db:setup
   Reads .env.local / .env first, so the same command fills your live Turso database. */
for (const f of [".env.local", ".env"]) {
  try { process.loadEnvFile(f); } catch {}
}

async function main() {
  const { migrate } = await import("drizzle-orm/libsql/migrator");
  const { db } = await import("../src/db");
  const { seedDemo } = await import("../src/lib/seed");
  const url = process.env.DATABASE_URL ?? "file:local.db";
  console.log(`Database: ${url.startsWith("libsql") ? "Turso (live)" : url}`);
  console.log("Creating tables…");
  await migrate(db, { migrationsFolder: "./drizzle" });
  const t = Date.now();
  const r = await seedDemo();
  console.log(`Done in ${((Date.now() - t) / 1000).toFixed(1)}s. ${r.conversations} conversations, ${r.applications} applications.`);
  const { buildKb } = await import("../src/lib/knowledge");
  const kb = await buildKb();
  console.log(`Knowledge base: ${kb.chunks} chunks, ${kb.embedded ? "embedded with Gemini" : "keyword search (add GEMINI_API_KEY for embeddings)"}${kb.error ? ` · embedding failed: ${kb.error}` : ""}.`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
