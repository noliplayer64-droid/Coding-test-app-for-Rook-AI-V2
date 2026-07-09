import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { getPersonalization, updatePersonalization } from "@/lib/store";
import type { Personalization } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return NextResponse.json({ personalization: getPersonalization(user.id) });
}

export async function PUT(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;
  const body = (await req.json().catch(() => ({}))) as Partial<Personalization>;
  const patch: Partial<Personalization> = {};
  const fields: (keyof Personalization)[] = [
    "rook_gender",
    "rook_age",
    "rook_mood",
    "rook_tone",
    "rook_vibe",
    "user_name",
    "user_gender",
    "user_hobbies",
  ];
  for (const f of fields) {
    const v = body[f];
    if (typeof v === "string") patch[f] = v.slice(0, 300);
  }
  const personalization = updatePersonalization(user.id, patch);
  return NextResponse.json({ personalization });
}
