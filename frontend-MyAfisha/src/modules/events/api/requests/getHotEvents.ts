import { api } from "@shared/api/instance";
import type { EventResponse } from "./getEvents";

export interface HotEventResponse extends EventResponse {
  fillPercent: number;
  hoursLeft: number;
}

export const getHotEvents = async () => api.get<HotEventResponse[]>("events/hot");
