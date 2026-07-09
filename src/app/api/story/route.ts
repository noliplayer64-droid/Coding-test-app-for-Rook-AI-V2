import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { getChat, addMessage, getPersonalization, listMemories, renameChat, listMessages } from "@/lib/store";
import { buildStoryPrompt } from "@/lib/prompt";
import { chatComplete, generateTitle, type ChatTurn } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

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
  addMessage(chat.id, "user", `📖 Write a story: ${prompt}`, "text");

  const personalization = getPersonalization(user.id);
  const memories = listMemories(user.id);
  const system = buildStoryPrompt(personalization, memories);

  const turns: ChatTurn[] = [
    { role: "system", content: system },
    { role: "user", content: `Write a story based on this prompt:\n\n${prompt}` },
  ];

  let story: string;
  try {
    story = await chatComplete(turns, 0.95);
  } catch (e) {
    return NextResponse.json(
      { error: "Story generation failed. " + (e instanceof Error ? e.message : "") },
      { status: 502 }
    );
  }

  const assistant = addMessage(chat.id, "assistant", story, "story");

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
