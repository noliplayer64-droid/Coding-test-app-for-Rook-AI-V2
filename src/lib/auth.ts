import crypto from "crypto";
import { getDb } from "./db";
import { getSession } from "./session";
import type { User } from "./types";

export interface GoogleProfile {
  email: string;
  name?: string | null;
  picture?: string | null;
}

export function upsertUser(profile: GoogleProfile): User {
  const db = getDb();
  const now = Date.now();
  const existing = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(profile.email) as User | undefined;

  if (existing) {
    db.prepare("UPDATE users SET name = ?, picture = ? WHERE id = ?").run(
      profile.name ?? existing.name,
      profile.picture ?? existing.picture,
      existing.id
    );
    return { ...existing, name: profile.name ?? existing.name, picture: profile.picture ?? existing.picture };
  }

  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO users (id, email, name, picture, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, profile.email, profile.name ?? null, profile.picture ?? null, now);

  // seed default personalization row
  db.prepare("INSERT OR IGNORE INTO personalization (user_id) VALUES (?)").run(id);

  return { id, email: profile.email, name: profile.name ?? null, picture: profile.picture ?? null, created_at: now };
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(session.userId) as User | undefined;
  return user ?? null;
}
