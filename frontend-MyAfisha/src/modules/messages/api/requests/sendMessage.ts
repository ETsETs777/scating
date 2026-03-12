import { api } from "@shared/api/instance";

import type { Message } from "./getMessages";

export interface SendMessageParams {
  receiverId: string;
  content: string;
}

export const sendMessage = ({
  params,
  config
}: RequestConfig<SendMessageParams>) =>
  api.post<Message>("messages", params, config);
