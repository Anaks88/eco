import { NextResponse } from "next/server";
import { getDbClient } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    await getDbClient().execute("SELECT 1");
    return NextResponse.json({ status: "ok", database: "reachable" });
  } catch {
    return NextResponse.json(
      { status: "error", database: "unavailable" },
      { status: 503 },
    );
  }
}
