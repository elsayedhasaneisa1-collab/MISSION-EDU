import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __missionEduPool?: Pool;
};

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && process.env.NODE_ENV === "production") {
  console.warn("[db] DATABASE_URL is not set. Database queries will fail until it is configured.");
}

function createPool(): Pool {
  const pool = new Pool({
    // placeholder keeps `next build` working without env; no connection is opened until a query runs.
    connectionString: databaseUrl || "postgresql://invalid:invalid@127.0.0.1:1/unconfigured",
    max: Number(process.env.DB_POOL_MAX ?? 8) || 8,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 5_000,
  });
  // بدون listener، خطأ اتصال خامل كان بيوقّع الـ process كلها.
  pool.on("error", (error) => {
    console.error("[db] idle client error:", error.message);
  });
  return pool;
}

export const pool = globalForDb.__missionEduPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__missionEduPool = pool;
}

export const db = drizzle(pool);
