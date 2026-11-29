import "server-only";

import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "@/lib/db/schema";

let client: Client | undefined;

/** Return the shared Turso/libSQL client for this server process. */
export function getDbClient(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("TURSO_DATABASE_URL is not configured. Add it to .env.local.");
  }
  if (url.startsWith("libsql://") && !authToken) {
    throw new Error("TURSO_AUTH_TOKEN is required for a remote Turso database.");
  }

  client ??= createClient({ url, authToken });
  return client;
}

/** Create a Drizzle ORM instance backed by the shared Turso client. */
export function getDb() {
  return drizzle(getDbClient(), { schema });
}
