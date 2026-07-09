import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { listChats, createChat } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return NextResponse.json({ chats: listChats(user.id) });
}

export async function POST() {
  const { user, error } = await requireUser();
  if (error) return error;
  const chat = createChat(user.id);
  return NextResponse.json({ chat });
}
