import { Pool } from "pg";
import { createStore } from "./store";

const runtime = globalThis as typeof globalThis & { crmPool?: Pool };
export const pool = runtime.crmPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  // Avoid silently connecting to the default local PostgreSQL database.
  ...(process.env.DATABASE_URL ? {} : { host: "unconfigured.invalid" }),
  max: 8, connectionTimeoutMillis: 10000,
});
export const storeBase = createStore(pool);
