import { loadEnvConfig } from "@next/env";
import { createClient } from "@libsql/client";

loadEnvConfig(process.cwd());

const requiredTables = [
  "users",
  "sessions",
  "login_attempts",
  "categories",
  "products",
  "orders",
  "order_items",
];

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) throw new Error("Configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in .env.local first.");

  const client = createClient({ url, authToken });
  try {
    const result = await client.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
    const existing = new Set(result.rows.map((row) => String(row.name)));
    const missing = requiredTables.filter((table) => !existing.has(table));
    if (missing.length) throw new Error(`Migration verification failed; missing tables: ${missing.join(", ")}`);
    console.info(`Verified required tables: ${requiredTables.join(", ")}`);
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Unable to verify the database.");
  process.exitCode = 1;
});
