import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { getChat, listMessages, deleteChat, renameChat } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { user, error } = await requireUser();
  if (error) return error;
  const chat = getChat(user.id, params.id);
  if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  return NextResponse.json({ chat, messages: listMessages(chat.id) });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { user, error } = await requireUser();
  if (error) return error;
  const chat = getChat(user.id, params.id);
  if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 80) : "";
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  renameChat(user.id, chat.id, title);
  return NextResponse.json({ ok: true, title });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { user, error } = await requireUser();
  if (error) return error;
  const ok = deleteChat(user.id, params.id);
  if (!ok) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
