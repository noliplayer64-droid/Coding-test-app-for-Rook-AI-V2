import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { upsertUser } from "@/lib/auth";
import { createSession } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "Google login is not configured (missing GOOGLE_CLIENT_ID)." },
      { status: 501 }
    );
  }

  const { credential } = await req.json().catch(() => ({ credential: null }));
  if (!credential || typeof credential !== "string") {
    return NextResponse.json({ error: "Missing Google credential." }, { status: 400 });
  }

  const client = new OAuth2Client(clientId);
  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    return NextResponse.json({ error: "Invalid Google credential." }, { status: 401 });
  }

  if (!payload?.email || !payload.email_verified) {
    return NextResponse.json({ error: "Google account email not verified." }, { status: 401 });
  }

  const user = upsertUser({
    email: payload.email,
    name: payload.name ?? null,
    picture: payload.picture ?? null,
  });

  await createSession({ userId: user.id, email: user.email });
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, picture: user.picture } });
}
