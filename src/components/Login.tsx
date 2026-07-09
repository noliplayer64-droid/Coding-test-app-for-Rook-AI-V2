"use client";

import { useEffect, useRef, useState } from "react";
import { api, type MeResponse } from "@/lib/client";

interface GsiWindow extends Window {
  google?: {
    accounts: {
      id: {
        initialize: (config: { client_id: string; callback: (r: { credential: string }) => void }) => void;
        renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
      };
    };
  };
}

export default function Login({ config, onLoggedIn }: { config: MeResponse; onLoggedIn: () => void }) {
  const btnRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [devEmail, setDevEmail] = useState("");
  const [devName, setDevName] = useState("");

  useEffect(() => {
    if (!config.googleClientId || !btnRef.current) return;
    const scriptId = "google-gsi";
    const render = () => {
      const w = window as GsiWindow;
      if (!w.google || !btnRef.current) return;
      w.google.accounts.id.initialize({
        client_id: config.googleClientId!,
        callback: async (resp) => {
          setError(null);
          setBusy(true);
          try {
            await api.googleLogin(resp.credential);
            onLoggedIn();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Login failed");
          } finally {
            setBusy(false);
          }
        },
      });
      w.google.accounts.id.renderButton(btnRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "pill",
        text: "signin_with",
        logo_alignment: "left",
      });
    };
    if (document.getElementById(scriptId)) {
      render();
      return;
    }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.id = scriptId;
    s.onload = render;
    document.body.appendChild(s);
  }, [config.googleClientId, onLoggedIn]);

  const doDevLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.devLogin(devEmail, devName);
      onLoggedIn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-md rounded-2xl border border-corvid-border bg-corvid-panel p-8 shadow-glow">
        <div className="mb-2 flex items-center gap-3">
          <span className="text-4xl">🪶</span>
          <h1 className="text-3xl font-bold accent-gradient-text">Corvid AI</h1>
        </div>
        <p className="mb-8 text-sm text-gray-400">
          Sign in with your Google (Gmail) account to chat with <span className="text-corvid-cyan">Rook</span> — with
          memory, story &amp; image generation, and full personalization.
        </p>

        {config.googleClientId ? (
          <div className="flex justify-center">
            <div ref={btnRef} />
          </div>
        ) : (
          <div className="rounded-lg border border-corvid-border bg-corvid-card p-4 text-sm text-gray-300">
            Google sign-in isn&apos;t configured yet (no <code className="text-corvid-cyan">GOOGLE_CLIENT_ID</code>).
          </div>
        )}

        {config.devLoginEnabled && (
          <div className="mt-6 border-t border-corvid-border pt-6">
            <p className="mb-3 text-xs uppercase tracking-wide text-gray-500">Developer login (testing only)</p>
            <div className="space-y-2">
              <input
                value={devEmail}
                onChange={(e) => setDevEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full rounded-lg border border-corvid-border bg-black px-3 py-2 text-sm text-white outline-none focus:border-corvid-purple"
              />
              <input
                value={devName}
                onChange={(e) => setDevName(e.target.value)}
                placeholder="Display name (optional)"
                className="w-full rounded-lg border border-corvid-border bg-black px-3 py-2 text-sm text-white outline-none focus:border-corvid-purple"
              />
              <button
                onClick={doDevLogin}
                disabled={busy}
                className="w-full rounded-lg accent-gradient-bg px-3 py-2 text-sm font-semibold text-black disabled:opacity-50"
              >
                {busy ? "Signing in…" : "Continue"}
              </button>
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      </div>
    </div>
  );
}
