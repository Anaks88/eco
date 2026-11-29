import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import { createClient } from "@libsql/client";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { users } from "../src/lib/db/schema";

loadEnvConfig(process.cwd());

async function promptSecret(message: string) {
  if (!stdin.isTTY || !stdin.setRawMode) throw new Error("Run this command in an interactive terminal to enter the admin password safely.");
  stdout.write(message);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");
  return new Promise<string>((resolve, reject) => {
    let value = "";
    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    };
    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          cleanup();
          reject(new Error("Admin creation cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
          stdout.write("\b \b");
        } else if (character >= " ") {
          value += character;
          stdout.write("*");
        }
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  let email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  let name = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  let password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

  if (!url) throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in .env.local before running this command.");
  const prompts = createInterface({ input: stdin, output: stdout });
  try {
    email ||= (await prompts.question("Admin email: ")).trim().toLowerCase();
    name ||= (await prompts.question("Admin display name: ")).trim();
  } finally {
    prompts.close();
  }
  password ||= await promptSecret("Admin password (10+ characters): ");
  if (!email || !name || !password) throw new Error("Admin email, name, and password are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Provide a valid email and an admin password between 10 characters and 72 UTF-8 bytes.");
  }

  const client = createClient({ url, authToken });
  const db = drizzle(client);
  try {
    const [adminCount] = await db.select({ value: count() }).from(users).where(eq(users.role, "admin"));
    if (adminCount.value > 0) throw new Error("An admin already exists. Use the dashboard's user management to grant another admin role.");

    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) throw new Error("That email already belongs to an account.");

    await db.insert(users).values({
      id: randomUUID(),
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
    });
    console.info(`Admin account created for ${email}. Remove the bootstrap password from your environment now.`);
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Unable to create the admin account.");
  process.exitCode = 1;
});
