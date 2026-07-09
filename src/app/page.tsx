"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type MeResponse } from "@/lib/client";
import Login from "@/components/Login";
import App from "@/components/App";

export default function Home() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.me();
      setMe(r);
    } catch {
      setMe(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-corvid-cyan">
        <span className="text-lg">🪶 Loading Corvid AI…</span>
      </div>
    );
  }

  if (!me || !me.user) {
    return <Login config={me ?? { user: null, googleClientId: null, googleConfigured: false, devLoginEnabled: false }} onLoggedIn={refresh} />;
  }

  return <App user={me.user} onLoggedOut={refresh} />;
}
