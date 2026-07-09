"use client";

import { useEffect, useState } from "react";
import Modal from "./Modal";
import { api } from "@/lib/client";
import type { Memory } from "@/lib/types";

export default function MemoryPanel({ onClose }: { onClose: () => void }) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => api.listMemories().then((r) => setMemories(r.memories)).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    const content = input.trim();
    if (!content) return;
    const r = await api.addMemory(content);
    setMemories((m) => [r.memory, ...m]);
    setInput("");
  };

  const remove = async (id: string) => {
    await api.deleteMemory(id);
    setMemories((m) => m.filter((x) => x.id !== id));
  };

  return (
    <Modal title="Memory" onClose={onClose}>
      <p className="mb-4 text-sm text-gray-400">
        Rook remembers these across every chat. In a conversation, say{" "}
        <span className="text-corvid-cyan">&quot;remember&hellip;&quot;</span> or{" "}
        <span className="text-corvid-purple">&quot;save to memory&hellip;&quot;</span> and it&apos;s added here
        automatically.
      </p>

      <div className="mb-5 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add a memory manually…"
          className="flex-1 rounded-lg border border-corvid-border bg-black px-3 py-2 text-sm text-white outline-none focus:border-corvid-purple"
        />
        <button onClick={add} className="rounded-lg accent-gradient-bg px-4 py-2 text-sm font-semibold text-black">
          Add
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : memories.length === 0 ? (
        <p className="text-sm text-gray-500">No memories yet.</p>
      ) : (
        <ul className="space-y-2">
          {memories.map((m) => (
            <li
              key={m.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-corvid-border bg-corvid-card px-3 py-2"
            >
              <span className="text-sm text-gray-200">{m.content}</span>
              <button
                onClick={() => remove(m.id)}
                className="shrink-0 text-xs text-gray-500 hover:text-red-400"
                aria-label="Delete memory"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
