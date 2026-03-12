import { api } from "@shared/api/instance";

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  readAt?: string;
  createdAt: string;
  isMine: boolean;
}

export const getMessages = ({
  params,
  config
}: RequestConfig<{ userId: string }>) =>
  api.get<Message[]>(`messages/${params.userId}`, config);
