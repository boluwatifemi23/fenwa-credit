import { and, asc, eq, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** Next officer in turn: the active officer assigned longest ago (FR-13). */
export async function nextOfficer() {
  const [o] = await db.select().from(s.officers)
    .where(and(eq(s.officers.active, true), eq(s.officers.role, "officer")))
    .orderBy(sql`coalesce(${s.officers.lastAssignedAt}, '')`, asc(s.officers.order)).limit(1);
  if (o) await db.update(s.officers).set({ lastAssignedAt: new Date().toISOString() }).where(eq(s.officers.id, o.id));
  return o?.id ?? null;
}

