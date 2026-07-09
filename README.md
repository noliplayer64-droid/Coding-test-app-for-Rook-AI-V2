# Corvid AI

An LLM chat app featuring **Rook**, a ChatGPT-style assistant. White text on a black
background with purple + cyan accents.

## Features

- **Chatbot** — conversational assistant powered by an LLM (OpenAI).
- **Memory** — say _"remember …"_ or _"save to memory …"_ in chat and Rook stores the
  fact permanently; it's injected into every future conversation. Manage memories in the
  Memory panel.
- **Story generation** — Story mode writes original stories from your prompt.
- **Image generation** — Image mode generates images from your prompt.
- **Personalization** — change Rook's **gender, age, mood, tone, and vibe**, and tell Rook
  **your name, your gender, and your hobbies**.
- **Chats** — each chat is auto-named from your first message, listed in the sidebar, and
  can be deleted.
- **Accounts** — every user signs in with their **Google (Gmail)** account and gets their
  own private chats, memories, and personalization.

## Tech stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- SQLite (`better-sqlite3`) for persistence
- Google Identity Services for Gmail sign-in; signed JWT session cookies (`jose`)
- OpenAI SDK for chat / story / image generation

## Setup

```bash
npm install
cp .env.example .env        # fill in the values (see below)
npm run dev                 # http://localhost:3000
```

### Environment variables

| Variable            | Purpose                                                             |
| ------------------- | ------------------------------------------------------------------- |
| `SESSION_SECRET`    | Secret for signing session cookies (required in production).        |
| `OPENAI_API_KEY`    | Enables real chat/story/image generation. Omit for demo mode.       |
| `OPENAI_CHAT_MODEL` | Chat model (default `gpt-4o-mini`).                                 |
| `OPENAI_IMAGE_MODEL`| Image model (default `gpt-image-1`).                                |
| `GOOGLE_CLIENT_ID`  | Google OAuth Web client ID for Gmail sign-in.                       |
| `ALLOW_DEV_LOGIN`   | `true` enables an email-only login fallback for local testing.      |

**Demo mode:** without `OPENAI_API_KEY`, chat/story return canned text and image
generation returns a placeholder graphic — so the full UI is usable without any keys.

### Google sign-in

1. Create a **Web application** OAuth client at
   <https://console.cloud.google.com/apis/credentials>.
2. Add your origin (e.g. `http://localhost:3000`) under **Authorized JavaScript origins**.
3. Put the client ID in `GOOGLE_CLIENT_ID`.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` / `npm start` — production build & serve
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
