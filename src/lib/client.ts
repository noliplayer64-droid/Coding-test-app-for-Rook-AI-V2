import type { Chat, Message, Memory, Personalization } from "./types";

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface MeResponse {
  user: { id: string; email: string; name: string | null; picture: string | null } | null;
  googleClientId: string | null;
  googleConfigured: boolean;
  devLoginEnabled: boolean;
}

export const api = {
  me: () => jsonFetch<MeResponse>("/api/me"),
  googleLogin: (credential: string) =>
    jsonFetch<{ user: MeResponse["user"] }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),
  devLogin: (email: string, name: string) =>
    jsonFetch<{ user: MeResponse["user"] }>("/api/auth/dev-login", {
      method: "POST",
      body: JSON.stringify({ email, name }),
    }),
  logout: () => jsonFetch<{ ok: true }>("/api/auth/logout", { method: "POST" }),

  listChats: () => jsonFetch<{ chats: Chat[] }>("/api/chats"),
  createChat: () => jsonFetch<{ chat: Chat }>("/api/chats", { method: "POST" }),
  getChat: (id: string) => jsonFetch<{ chat: Chat; messages: Message[] }>(`/api/chats/${id}`),
  renameChat: (id: string, title: string) =>
    jsonFetch<{ ok: true; title: string }>(`/api/chats/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    }),
  deleteChat: (id: string) => jsonFetch<{ ok: true }>(`/api/chats/${id}`, { method: "DELETE" }),

  sendMessage: (chatId: string, message: string) =>
    jsonFetch<{ message: Message; savedMemory: string | null; newTitle: string | null }>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ chatId, message }),
    }),
  generateStory: (chatId: string, prompt: string) =>
    jsonFetch<{ message: Message; newTitle: string | null }>("/api/story", {
      method: "POST",
      body: JSON.stringify({ chatId, prompt }),
    }),
  generateImage: (chatId: string, prompt: string) =>
    jsonFetch<{ message: Message; newTitle: string | null }>("/api/image", {
      method: "POST",
      body: JSON.stringify({ chatId, prompt }),
    }),

  listMemories: () => jsonFetch<{ memories: Memory[] }>("/api/memories"),
  addMemory: (content: string) =>
    jsonFetch<{ memory: Memory }>("/api/memories", { method: "POST", body: JSON.stringify({ content }) }),
  deleteMemory: (id: string) => jsonFetch<{ ok: true }>(`/api/memories/${id}`, { method: "DELETE" }),

  getPersonalization: () => jsonFetch<{ personalization: Personalization }>("/api/personalization"),
  updatePersonalization: (patch: Partial<Personalization>) =>
    jsonFetch<{ personalization: Personalization }>("/api/personalization", {
      method: "PUT",
      body: JSON.stringify(patch),
    }),
};
