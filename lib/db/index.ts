import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  queryClient?: ReturnType<typeof postgres>;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add your Supabase Postgres connection string (server-only).",
    );
  }
  return url;
}

export function getDb() {
  if (!globalForDb.queryClient) {
    globalForDb.queryClient = postgres(getConnectionString(), {
      prepare: false,
      max: 10,
    });
  }
  return drizzle(globalForDb.queryClient, { schema });
}

export type Db = ReturnType<typeof getDb>;
