import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __missionEduPool?: Pool;
};

/**
 * Pool محدود لحماية موارد PostgreSQL:
 * - عدد اتصالات أقصى قابل للضبط من DB_POOL_MAX.
 * - إغلاق الاتصالات الخاملة بسرعة.
 * - timeout للاستعلام الواحد يمنع استعلامات معلّقة تستهلك الموارد.
 */
export const pool =
  globalForDb.__missionEduPool ??
  new Pool({
    connectionString: databaseUrl,
    max: Number(process.env.DB_POOL_MAX ?? 8),
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 8_000,
    application_name: "mission-edu",
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__missionEduPool = pool;
}

export const db = drizzle(pool);
