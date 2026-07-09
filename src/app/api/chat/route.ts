import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import {
  getChat,
  listMessages,
  addMessage,
  getPersonalization,
  listMemories,
  addMemory,
  renameChat,
} from "@/lib/store";
import { buildSystemPrompt } from "@/lib/prompt";
import { chatComplete, extractMemory, generateTitle, type ChatTurn } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = await req.json().catch(() => ({}));
  const chatId = typeof body.chatId === "string" ? body.chatId : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!chatId || !message) {
    return NextResponse.json({ error: "chatId and message are required" }, { status: 400 });
  }

  const chat = getChat(user.id, chatId);
  if (!chat) return NextResponse.json({ error: "Chat not found" }, { status: 404 });

  const priorMessages = listMessages(chat.id);
  const isFirstMessage = priorMessages.length === 0;

  // Persist the user's message
  addMessage(chat.id, "user", message, "text");

  // Memory trigger: "remember" / "save to memory" / ...
  let savedMemory: string | null = null;
  try {
    const mem = await extractMemory(message);
    if (mem) {
      addMemory(user.id, mem);
      savedMemory = mem;
    }
  } catch {
    // non-fatal
  }

  const personalization = getPersonalization(user.id);
  const memories = listMemories(user.id);
  const system = buildSystemPrompt(personalization, memories);

  const history: ChatTurn[] = [
    { role: "system", content: system },
    ...priorMessages
      .filter((m) => m.kind === "text" || m.kind === "story")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: message },
  ];
  if (savedMemory) {
    history.push({
      role: "system",
      content: `You just saved this to long-term memory: "${savedMemory}". Briefly confirm you'll remember it, then continue helping.`,
    });
  }

  let reply: string;
  try {
    reply = await chatComplete(history);
  } catch (e) {
    return NextResponse.json(
      { error: "The assistant failed to respond. " + (e instanceof Error ? e.message : "") },
      { status: 502 }
    );
  }

  const assistant = addMessage(chat.id, "assistant", reply, "text");

  // Auto-name the chat from the first message
  let newTitle: string | null = null;
  if (isFirstMessage) {
    try {
      newTitle = await generateTitle(message);
      renameChat(user.id, chat.id, newTitle);
    } catch {
      // keep default title
    }
  }

  return NextResponse.json({ message: assistant, savedMemory, newTitle });
}
