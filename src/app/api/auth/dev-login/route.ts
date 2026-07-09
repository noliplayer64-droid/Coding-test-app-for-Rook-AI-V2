import { NextResponse } from "next/server";
import { upsertUser } from "@/lib/auth";
import { createSession } from "@/lib/session";

export const runtime = "nodejs";

/**
 * Development-only login fallback so the app is usable/testable without
 * configuring Google OAuth. Enabled only when ALLOW_DEV_LOGIN=true.
 * Production uses Google (Gmail) sign-in via /api/auth/google.
 */
export async function POST(req: Request) {
  if (process.env.ALLOW_DEV_LOGIN !== "true") {
    return NextResponse.json({ error: "Dev login is disabled." }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const user = upsertUser({ email, name: name || email.split("@")[0], picture: null });
  await createSession({ userId: user.id, email: user.email });
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, picture: user.picture } });
}
