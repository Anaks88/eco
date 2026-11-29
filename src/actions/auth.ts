'use server';

import "server-only";

import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { and, eq, gt, lt, or } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { loginAttempts, sessions, users } from "@/lib/db/schema";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { emailSchema, passwordSchema, registerSchema } from "@/lib/validations";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

async function getIpDigest() {
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-real-ip") ?? requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256").update(ip).digest("hex");
}

function safeRedirect(value: FormDataEntryValue | null, fallback: string) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export async function loginAction(formData: FormData) {
  const emailResult = emailSchema.safeParse(formData.get("email"));
  const passwordResult = passwordSchema.safeParse(formData.get("password"));
  const requestedAdmin = formData.get("admin") === "true";
  const ipDigest = await getIpDigest();
  const email = emailResult.success ? emailResult.data : "invalid";
  const db = getDb();
  await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
  const since = new Date(Date.now() - WINDOW_MS);
  const recentAttempts = await db
    .select({ id: loginAttempts.id })
    .from(loginAttempts)
    .where(and(gt(loginAttempts.attemptedAt, since), or(eq(loginAttempts.email, email), eq(loginAttempts.ipDigest, ipDigest))))
    .limit(MAX_ATTEMPTS);

  if (recentAttempts.length >= MAX_ATTEMPTS) {
    redirect(requestedAdmin ? "/admin/login?error=throttled" : "/login?error=throttled");
  }

  await db.insert(loginAttempts).values({ email, ipDigest });
  if (!emailResult.success || !passwordResult.success) {
    redirect(requestedAdmin ? "/admin/login?error=invalid" : "/login?error=invalid");
  }

  const [user] = await db.select().from(users).where(eq(users.email, emailResult.data)).limit(1);
  const validPassword = user ? await bcrypt.compare(passwordResult.data, user.passwordHash) : false;
  if (!user || !validPassword || !user.isActive || (requestedAdmin && user.role !== "admin")) {
    redirect(requestedAdmin ? "/admin/login?error=invalid" : "/login?error=invalid");
  }

  await db.delete(loginAttempts).where(or(eq(loginAttempts.email, emailResult.data), eq(loginAttempts.ipDigest, ipDigest)));
  await createSession(user.id);
  if (user.role === "admin") redirect("/admin");
  redirect(safeRedirect(formData.get("next"), "/account"));
}

export async function registerAction(formData: FormData) {
  const ipDigest = await getIpDigest();
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/register?error=invalid");

  const db = getDb();
  await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
  const since = new Date(Date.now() - WINDOW_MS);
  const recentAttempts = await db.select({ id: loginAttempts.id }).from(loginAttempts)
    .where(and(eq(loginAttempts.ipDigest, ipDigest), gt(loginAttempts.attemptedAt, since)))
    .limit(MAX_ATTEMPTS);
  if (recentAttempts.length >= MAX_ATTEMPTS) redirect("/register?error=throttled");
  await db.insert(loginAttempts).values({ email: parsed.data.email, ipDigest });
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, parsed.data.email)).limit(1);
  if (existing) redirect("/register?error=exists");

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const id = randomUUID();
    await db.insert(users).values({
      id,
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "customer",
    });
    await db.delete(loginAttempts).where(eq(loginAttempts.ipDigest, ipDigest));
    await createSession(id);
  } catch {
    redirect("/register?error=failed");
  }
  redirect("/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (name.length < 2 || name.length > 100 || phone.length > 40) redirect("/account?error=invalid");
  await getDb().update(users).set({ name, phone: phone || null, updatedAt: new Date() }).where(eq(users.id, user.id));
  redirect("/account?updated=profile");
}

export async function changePasswordAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPasswordResult = passwordSchema.safeParse(formData.get("newPassword"));
  if (!newPasswordResult.success || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    redirect("/account?error=password");
  }

  const passwordHash = await bcrypt.hash(newPasswordResult.data, 12);
  const db = getDb();
  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, user.id));
  await db.delete(sessions).where(eq(sessions.userId, user.id));
  await createSession(user.id);
  redirect("/account?updated=password");
}
