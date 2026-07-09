import OpenAI from "openai";
import crypto from "crypto";
import fs from "fs";
import path from "path";

export interface ChatTurn {
  role: "system" | "user" | "assistant";
  content: string;
}

const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";

let client: OpenAI | null = null;

export function llmConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/** Full conversational completion. Falls back to a canned reply when no key is set. */
export async function chatComplete(messages: ChatTurn[], temperature = 0.8): Promise<string> {
  if (!llmConfigured()) return mockReply(messages);
  const res = await getClient().chat.completions.create({
    model: CHAT_MODEL,
    temperature,
    messages,
  });
  return res.choices[0]?.message?.content?.trim() || "";
}

/** Generate a short (3-5 word) chat title from the user's first message. */
export async function generateTitle(firstMessage: string): Promise<string> {
  const trimmed = firstMessage.trim();
  if (!llmConfigured()) {
    const words = trimmed.replace(/\s+/g, " ").split(" ").slice(0, 5).join(" ");
    return (words || "New chat").slice(0, 48);
  }
  const out = await chatComplete(
    [
      {
        role: "system",
        content:
          "You create very short chat titles (3-5 words, no quotes, no trailing punctuation) that summarize the user's first message.",
      },
      { role: "user", content: `First message: ${trimmed}\n\nTitle:` },
    ],
    0.4
  );
  return (out.replace(/^["']|["']$/g, "").trim() || "New chat").slice(0, 48);
}

/**
 * Decide whether the user asked Rook to remember something, and extract the fact.
 * Returns the memory content to store, or null.
 */
export async function extractMemory(userMessage: string): Promise<string | null> {
  const lower = userMessage.toLowerCase();
  const triggers = ["remember", "save to memory", "don't forget", "dont forget", "keep in mind", "note that"];
  if (!triggers.some((t) => lower.includes(t))) return null;

  if (!llmConfigured()) {
    // naive extraction: strip the trigger phrase
    let cleaned = userMessage;
    for (const t of ["please remember that", "please remember", "remember that", "remember", "save to memory that", "save to memory", "don't forget that", "dont forget", "keep in mind that", "keep in mind", "note that"]) {
      const re = new RegExp("^\\s*" + t + "[:,\\s]*", "i");
      if (re.test(cleaned)) {
        cleaned = cleaned.replace(re, "");
        break;
      }
    }
    return cleaned.trim() || userMessage.trim();
  }

  const out = await chatComplete(
    [
      {
        role: "system",
        content:
          "The user may be asking the assistant to remember a fact about them or their preferences. Extract the single fact to remember as a concise statement (first person, e.g. 'My favorite color is blue'). If there is nothing meaningful to remember, reply with exactly NONE.",
      },
      { role: "user", content: userMessage },
    ],
    0.2
  );
  const cleaned = out.trim();
  if (!cleaned || cleaned.toUpperCase() === "NONE") return null;
  return cleaned;
}

/** Generate an image, persist it to /public/generated, and return its public path. */
export async function generateImage(prompt: string): Promise<string> {
  if (!llmConfigured()) return placeholderImage(prompt);

  const res = await getClient().images.generate({
    model: IMAGE_MODEL,
    prompt,
    size: "1024x1024",
    n: 1,
  });

  const b64 = res.data?.[0]?.b64_json;
  const url = res.data?.[0]?.url;

  if (b64) {
    return saveImage(Buffer.from(b64, "base64"));
  }
  if (url) {
    const resp = await fetch(url);
    const buf = Buffer.from(await resp.arrayBuffer());
    return saveImage(buf);
  }
  return placeholderImage(prompt);
}

function saveImage(buf: Buffer): string {
  const dir = path.join(process.cwd(), "public", "generated");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.png`;
  fs.writeFileSync(path.join(dir, name), buf);
  return `/generated/${name}`;
}

// ---- Mock fallbacks (used when OPENAI_API_KEY is not set) ----

function mockReply(messages: ChatTurn[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const q = lastUser?.content ?? "";
  return (
    "🪶 (demo mode — no LLM key configured) I'm Rook. You said: \"" +
    q.slice(0, 200) +
    "\". Add an OPENAI_API_KEY to enable full ChatGPT-level responses."
  );
}

function placeholderImage(prompt: string): string {
  const dir = path.join(process.cwd(), "public", "generated");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const label = prompt.replace(/&/g, "&amp;").replace(/</g, "&lt;").slice(0, 60);
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a855f7"/>
      <stop offset="100%" stop-color="#22d3ee"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="#000"/>
  <rect width="1024" height="1024" fill="url(#g)" opacity="0.18"/>
  <text x="50%" y="46%" fill="#fff" font-family="Arial" font-size="42" text-anchor="middle">Corvid AI — demo image</text>
  <text x="50%" y="54%" fill="#22d3ee" font-family="Arial" font-size="28" text-anchor="middle">${label}</text>
</svg>`;
  const name = `${crypto.randomUUID()}.svg`;
  fs.writeFileSync(path.join(dir, name), svg);
  return `/generated/${name}`;
}
