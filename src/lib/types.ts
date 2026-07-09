export interface User {
  id: string;
  email: string;
  name: string | null;
  picture: string | null;
  created_at: number;
}

export interface Personalization {
  user_id: string;
  rook_gender: string;
  rook_age: string;
  rook_mood: string;
  rook_tone: string;
  rook_vibe: string;
  user_name: string;
  user_gender: string;
  user_hobbies: string;
}

export interface Chat {
  id: string;
  user_id: string;
  title: string;
  created_at: number;
  updated_at: number;
}

export type MessageRole = "user" | "assistant" | "system";
export type MessageKind = "text" | "story" | "image";

export interface Message {
  id: string;
  chat_id: string;
  role: MessageRole;
  kind: MessageKind;
  content: string;
  image_url: string | null;
  created_at: number;
}

export interface Memory {
  id: string;
  user_id: string;
  content: string;
  created_at: number;
}
