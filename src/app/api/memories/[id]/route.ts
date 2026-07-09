import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { deleteMemory } from "@/lib/store";

export const runtime = "nodejs";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { user, error } = await requireUser();
  if (error) return error;
  const ok = deleteMemory(user.id, params.id);
  if (!ok) return NextResponse.json({ error: "Memory not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
