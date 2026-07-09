import crypto from "crypto";
import { getDb } from "./db";
import type { Chat, Message, Memory, Personalization, MessageKind, MessageRole } from "./types";

// ---- Personalization ----

export function getPersonalization(userId: string): Personalization {
  const db = getDb();
  db.prepare("INSERT OR IGNORE INTO personalization (user_id) VALUES (?)").run(userId);
  return db.prepare("SELECT * FROM personalization WHERE user_id = ?").get(userId) as Personalization;
}

const PERSONALIZATION_FIELDS = [
  "rook_gender",
  "rook_age",
  "rook_mood",
  "rook_tone",
  "rook_vibe",
  "user_name",
  "user_gender",
  "user_hobbies",
] as const;

export function updatePersonalization(userId: string, patch: Partial<Personalization>): Personalization {
  const db = getDb();
  getPersonalization(userId); // ensure row exists
  const updates: string[] = [];
  const values: string[] = [];
  for (const field of PERSONALIZATION_FIELDS) {
    const v = patch[field];
    if (typeof v === "string") {
      updates.push(`${field} = ?`);
      values.push(v);
    }
  }
  if (updates.length) {
    db.prepare(`UPDATE personalization SET ${updates.join(", ")} WHERE user_id = ?`).run(...values, userId);
  }
  return getPersonalization(userId);
}

// ---- Chats ----

export function listChats(userId: string): Chat[] {
  return getDb()
    .prepare("SELECT * FROM chats WHERE user_id = ? ORDER BY updated_at DESC")
    .all(userId) as Chat[];
}

export function createChat(userId: string, title = "New chat"): Chat {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = Date.now();
  db.prepare(
    "INSERT INTO chats (id, user_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, userId, title, now, now);
  return { id, user_id: userId, title, created_at: now, updated_at: now };
}

export function getChat(userId: string, chatId: string): Chat | null {
  const chat = getDb()
    .prepare("SELECT * FROM chats WHERE id = ? AND user_id = ?")
    .get(chatId, userId) as Chat | undefined;
  return chat ?? null;
}

export function renameChat(userId: string, chatId: string, title: string): void {
  getDb().prepare("UPDATE chats SET title = ? WHERE id = ? AND user_id = ?").run(title, chatId, userId);
}

export function touchChat(chatId: string): void {
  getDb().prepare("UPDATE chats SET updated_at = ? WHERE id = ?").run(Date.now(), chatId);
}

export function deleteChat(userId: string, chatId: string): boolean {
  const res = getDb().prepare("DELETE FROM chats WHERE id = ? AND user_id = ?").run(chatId, userId);
  return res.changes > 0;
}

// ---- Messages ----

export function listMessages(chatId: string): Message[] {
  return getDb()
    .prepare("SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC")
    .all(chatId) as Message[];
}

export function addMessage(
  chatId: string,
  role: MessageRole,
  content: string,
  kind: MessageKind = "text",
  imageUrl: string | null = null
): Message {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = Date.now();
  db.prepare(
    "INSERT INTO messages (id, chat_id, role, kind, content, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, chatId, role, kind, content, imageUrl, now);
  touchChat(chatId);
  return { id, chat_id: chatId, role, kind, content, image_url: imageUrl, created_at: now };
}

// ---- Memories ----

export function listMemories(userId: string): Memory[] {
  return getDb()
    .prepare("SELECT * FROM memories WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as Memory[];
}

export function addMemory(userId: string, content: string): Memory {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = Date.now();
  db.prepare("INSERT INTO memories (id, user_id, content, created_at) VALUES (?, ?, ?, ?)").run(
    id,
    userId,
    content,
    now
  );
  return { id, user_id: userId, content, created_at: now };
}

export function deleteMemory(userId: string, id: string): boolean {
  const res = getDb().prepare("DELETE FROM memories WHERE id = ? AND user_id = ?").run(id, userId);
  return res.changes > 0;
}
