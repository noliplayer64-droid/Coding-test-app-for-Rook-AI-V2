import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID);
  const devLoginEnabled = process.env.ALLOW_DEV_LOGIN === "true";
  if (!user) {
    return NextResponse.json({
      user: null,
      googleClientId: process.env.GOOGLE_CLIENT_ID ?? null,
      googleConfigured,
      devLoginEnabled,
    });
  }
  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, picture: user.picture },
    googleClientId: process.env.GOOGLE_CLIENT_ID ?? null,
    googleConfigured,
    devLoginEnabled,
  });
}
