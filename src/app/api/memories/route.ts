import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { listMemories, addMemory } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return NextResponse.json({ memories: listMemories(user.id) });
}

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) return NextResponse.json({ error: "content required" }, { status: 400 });
  const memory = addMemory(user.id, content.slice(0, 500));
  return NextResponse.json({ memory });
}
