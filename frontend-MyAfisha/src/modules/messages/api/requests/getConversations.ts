import { api } from "@shared/api/instance";

export interface Conversation {
  userId: string;
  fullName: string;
  avatarURL?: string;
  lastMessage?: string;
  lastAt: string;
  unreadCount: number;
}

export const getConversations = ({ config }: RequestConfig) =>
  api.get<Conversation[]>("messages", config);
