"use client";

import { useEffect, useState } from "react";
import Modal from "./Modal";
import { api } from "@/lib/client";
import type { Personalization } from "@/lib/types";
import {
  ROOK_GENDER_OPTIONS,
  ROOK_AGE_OPTIONS,
  ROOK_MOOD_OPTIONS,
  ROOK_TONE_OPTIONS,
  ROOK_VIBE_OPTIONS,
  USER_GENDER_OPTIONS,
} from "@/lib/options";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wide text-gray-400">{label}</span>
      {children}
    </label>
  );
}

const selectCls =
  "w-full rounded-lg border border-corvid-border bg-black px-3 py-2 text-sm text-white outline-none focus:border-corvid-cyan";
const inputCls =
  "w-full rounded-lg border border-corvid-border bg-black px-3 py-2 text-sm text-white outline-none focus:border-corvid-purple";

export default function PersonalizationPanel({ onClose }: { onClose: () => void }) {
  const [p, setP] = useState<Personalization | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getPersonalization().then((r) => setP(r.personalization)).catch(() => {});
  }, []);

  const set = (patch: Partial<Personalization>) => {
    setP((prev) => (prev ? { ...prev, ...patch } : prev));
    setSaved(false);
  };

  const save = async () => {
    if (!p) return;
    setSaving(true);
    try {
      const r = await api.updatePersonalization(p);
      setP(r.personalization);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Personalization" onClose={onClose}>
      {!p ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-corvid-purple">Rook&apos;s personality</h3>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Gender">
                <select className={selectCls} value={p.rook_gender} onChange={(e) => set({ rook_gender: e.target.value })}>
                  {ROOK_GENDER_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Age">
                <select className={selectCls} value={p.rook_age} onChange={(e) => set({ rook_age: e.target.value })}>
                  {ROOK_AGE_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Mood">
                <select className={selectCls} value={p.rook_mood} onChange={(e) => set({ rook_mood: e.target.value })}>
                  {ROOK_MOOD_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <Field label="Tone">
                <select className={selectCls} value={p.rook_tone} onChange={(e) => set({ rook_tone: e.target.value })}>
                  {ROOK_TONE_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </Field>
              <div className="col-span-2">
                <Field label="Vibe">
                  <select className={selectCls} value={p.rook_vibe} onChange={(e) => set({ rook_vibe: e.target.value })}>
                    {ROOK_VIBE_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-corvid-cyan">About you</h3>
            <Field label="What should Rook call you?">
              <input
                className={inputCls}
                value={p.user_name}
                onChange={(e) => set({ user_name: e.target.value })}
                placeholder="e.g. Alex"
              />
            </Field>
            <Field label="Your gender">
              <select className={selectCls} value={p.user_gender} onChange={(e) => set({ user_gender: e.target.value })}>
                {USER_GENDER_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o || "—"}</option>
                ))}
              </select>
            </Field>
            <Field label="Your hobbies & interests">
              <textarea
                className={inputCls + " min-h-[70px] resize-y"}
                value={p.user_hobbies}
                onChange={(e) => set({ user_hobbies: e.target.value })}
                placeholder="e.g. hiking, sci-fi novels, playing guitar"
              />
            </Field>
          </section>

          <div className="flex items-center justify-end gap-3">
            {saved && <span className="text-sm text-corvid-cyan">Saved ✓</span>}
            <button
              onClick={save}
              disabled={saving}
              className="rounded-lg accent-gradient-bg px-5 py-2 text-sm font-semibold text-black disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
