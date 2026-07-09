import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { getChat, addMessage, renameChat, listMessages } from "@/lib/store";
import { generateImage, generateTitle } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await req.json().catch(() => ({}));
  const chatId = typeof body.chatId === "string" ? body.chatId : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!chatId || !prompt) {
    return NextResponse.json({ error: "chatId and prompt are required" }, { status: 400 });
  }

  const chat = getChat(user.id, chatId);
  if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 });

  const isFirstMessage = listMessages(chat.id).length === 0;
  addMessage(chat.id, "user", `🎨 Generate an image: ${prompt}`, "text");

  let imageUrl: string;
  try {
    imageUrl = await generateImage(prompt);
  } catch (e) {
    return NextResponse.json(
      { error: "Image generation failed. " + (e instanceof Error ? e.message : "") },
      { status: 502 }
    );
  }

  const assistant = addMessage(chat.id, "assistant", prompt, "image", imageUrl);

  let newTitle: string | null = null;
  if (isFirstMessage) {
    try {
      newTitle = await generateTitle(prompt);
      renameChat(user.id, chat.id, newTitle);
    } catch {
      // keep default
    }
  }

  return NextResponse.json({ message: assistant, newTitle });
}
