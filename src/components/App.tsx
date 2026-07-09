"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, type MeResponse } from "@/lib/client";
import type { Chat, Message } from "@/lib/types";
import MemoryPanel from "./MemoryPanel";
import PersonalizationPanel from "./PersonalizationPanel";

type Mode = "chat" | "story" | "image";
type User = NonNullable<MeResponse["user"]>;

const MODES: { key: Mode; label: string; icon: string; placeholder: string }[] = [
  { key: "chat", label: "Chat", icon: "💬", placeholder: "Message Rook…  (say 'remember …' to save to memory)" },
  { key: "story", label: "Story", icon: "📖", placeholder: "Describe the story you want Rook to write…" },
  { key: "image", label: "Image", icon: "🎨", placeholder: "Describe an image for Rook to generate…" },
];

export default function App({ user, onLoggedOut }: { user: User; onLoggedOut: () => void }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("chat");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showMemory, setShowMemory] = useState(false);
  const [showPersonalization, setShowPersonalization] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadChats = useCallback(async () => {
    const r = await api.listChats();
    setChats(r.chats);
    return r.chats;
  }, []);

  useEffect(() => {
    loadChats().then((cs) => {
      if (cs.length) selectChat(cs[0].id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const selectChat = async (id: string) => {
    setActiveId(id);
    setError(null);
    const r = await api.getChat(id);
    setMessages(r.messages);
  };

  const newChat = async () => {
    const r = await api.createChat();
    setChats((c) => [r.chat, ...c]);
    setActiveId(r.chat.id);
    setMessages([]);
    setInput("");
  };

  const removeChat = async (id: string) => {
    if (!confirm("Delete this chat? This cannot be undone.")) return;
    await api.deleteChat(id);
    const remaining = chats.filter((c) => c.id !== id);
    setChats(remaining);
    if (activeId === id) {
      if (remaining.length) selectChat(remaining[0].id);
      else {
        setActiveId(null);
        setMessages([]);
      }
    }
  };

  const applyResult = (
    assistant: Message,
    userText: string,
    newTitle: string | null,
    chatId: string,
    savedMemory?: string | null
  ) => {
    const userMsg: Message = {
      id: "local-" + Date.now(),
      chat_id: chatId,
      role: "user",
      kind: "text",
      content: userText,
      image_url: null,
      created_at: Date.now() - 1,
    };
    setMessages((m) => [...m, userMsg, assistant]);
    setChats((cs) => {
      const updated = cs.map((c) =>
        c.id === chatId ? { ...c, title: newTitle ?? c.title, updated_at: Date.now() } : c
      );
      return [...updated].sort((a, b) => b.updated_at - a.updated_at);
    });
    if (savedMemory) {
      setNotice(`Saved to memory: “${savedMemory}”`);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    setSending(true);

    let chatId = activeId;
    try {
      if (!chatId) {
        const r = await api.createChat();
        setChats((c) => [r.chat, ...c]);
        chatId = r.chat.id;
        setActiveId(chatId);
      }
      setInput("");

      if (mode === "chat") {
        const displayText = text;
        const r = await api.sendMessage(chatId, text);
        applyResult(r.message, displayText, r.newTitle, chatId, r.savedMemory);
      } else if (mode === "story") {
        const r = await api.generateStory(chatId, text);
        applyResult(r.message, `📖 Write a story: ${text}`, r.newTitle, chatId);
      } else {
        const r = await api.generateImage(chatId, text);
        applyResult(r.message, `🎨 Generate an image: ${text}`, r.newTitle, chatId);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  const logout = async () => {
    await api.logout();
    onLoggedOut();
  };

  const activeMode = MODES.find((m) => m.key === mode)!;

  return (
    <div className="flex h-screen bg-black text-white">
      {/* Sidebar */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-corvid-border bg-corvid-panel">
        <div className="flex items-center gap-2 px-4 py-4">
          <span className="text-2xl">🪶</span>
          <h1 className="text-xl font-bold accent-gradient-text">Corvid AI</h1>
        </div>

        <div className="px-3">
          <button
            onClick={newChat}
            className="w-full rounded-lg accent-gradient-bg px-3 py-2 text-sm font-semibold text-black shadow-glow"
          >
            + New chat
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto px-2">
          {chats.length === 0 && <p className="px-2 py-4 text-sm text-gray-500">No chats yet.</p>}
          {chats.map((c) => (
            <div
              key={c.id}
              className={`group mb-1 flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                c.id === activeId
                  ? "border border-corvid-purple bg-corvid-card text-white"
                  : "text-gray-300 hover:bg-corvid-card"
              }`}
            >
              <button className="flex-1 truncate text-left" onClick={() => selectChat(c.id)} title={c.title}>
                {c.title}
              </button>
              <button
                onClick={() => removeChat(c.id)}
                className="ml-2 shrink-0 text-gray-500 opacity-0 hover:text-red-400 group-hover:opacity-100"
                aria-label="Delete chat"
              >
                🗑
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-2 border-t border-corvid-border p-3">
          <button
            onClick={() => setShowMemory(true)}
            className="w-full rounded-lg border border-corvid-border px-3 py-2 text-left text-sm text-gray-200 hover:border-corvid-cyan hover:text-corvid-cyan"
          >
            🧠 Memory
          </button>
          <button
            onClick={() => setShowPersonalization(true)}
            className="w-full rounded-lg border border-corvid-border px-3 py-2 text-left text-sm text-gray-200 hover:border-corvid-purple hover:text-corvid-purple"
          >
            ⚙️ Personalization
          </button>
          <div className="flex items-center justify-between pt-1">
            <span className="truncate text-xs text-gray-400" title={user.email}>
              {user.email}
            </span>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-red-400">
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto max-w-3xl">
            {messages.length === 0 && !sending && (
              <div className="mt-20 text-center">
                <div className="mb-3 text-5xl">🪶</div>
                <h2 className="text-2xl font-semibold accent-gradient-text">Hey, I&apos;m Rook</h2>
                <p className="mt-2 text-sm text-gray-400">
                  Ask me anything, or switch modes below to generate a story or an image. Tell me to
                  &quot;remember&quot; something and I&apos;ll keep it in memory.
                </p>
              </div>
            )}

            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}

            {sending && (
              <div className="mb-4 flex justify-start">
                <div className="rounded-2xl border border-corvid-border bg-corvid-card px-4 py-3 text-sm text-gray-300">
                  <span className="typing-dot">●</span>
                  <span className="typing-dot" style={{ animationDelay: "0.2s" }}>
                    ●
                  </span>
                  <span className="typing-dot" style={{ animationDelay: "0.4s" }}>
                    ●
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-corvid-border bg-corvid-panel px-4 py-3">
          <div className="mx-auto max-w-3xl">
            {notice && <div className="mb-2 text-center text-xs text-corvid-cyan">{notice}</div>}
            {error && <div className="mb-2 text-center text-xs text-red-400">{error}</div>}

            <div className="mb-2 flex gap-2">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMode(m.key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    mode === m.key
                      ? "accent-gradient-bg text-black"
                      : "border border-corvid-border text-gray-300 hover:border-corvid-cyan"
                  }`}
                >
                  {m.icon} {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder={activeMode.placeholder}
                className="max-h-40 flex-1 resize-none rounded-xl border border-corvid-border bg-black px-4 py-3 text-sm text-white outline-none focus:border-corvid-purple"
              />
              <button
                onClick={send}
                disabled={sending || !input.trim()}
                className="rounded-xl accent-gradient-bg px-5 py-3 text-sm font-semibold text-black shadow-glow disabled:opacity-40"
              >
                {sending ? "…" : "Send"}
              </button>
            </div>
          </div>
        </div>
      </main>

      {showMemory && <MemoryPanel onClose={() => setShowMemory(false)} />}
      {showPersonalization && <PersonalizationPanel onClose={() => setShowPersonalization(false)} />}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  if (message.kind === "image") {
    return (
      <div className="mb-4 flex justify-start">
        <div className="max-w-[80%] rounded-2xl border border-corvid-border bg-corvid-card p-2">
          <p className="px-2 py-1 text-xs text-gray-400">🎨 {message.content}</p>
          {message.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={message.image_url}
              alt={message.content}
              className="max-h-96 rounded-lg border border-corvid-border"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`mb-4 flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm ${
          isUser
            ? "bg-corvid-purple/20 border border-corvid-purple text-white"
            : message.kind === "story"
            ? "border border-corvid-cyan bg-corvid-cyan/10 text-gray-100"
            : "border border-corvid-border bg-corvid-card text-gray-100"
        }`}
      >
        {message.kind === "story" && <div className="mb-1 text-xs font-semibold text-corvid-cyan">📖 Story</div>}
        {message.content}
      </div>
    </div>
  );
}
