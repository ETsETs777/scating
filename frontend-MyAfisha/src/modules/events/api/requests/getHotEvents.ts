import { api } from "@shared/api/instance";
import type { EventResponse } from "./getEvents";

export interface HotEventResponse extends EventResponse {
  fillPercent: number;
  hoursLeft: number;
}

export const getHotEvents = async () => {
  return api.get<HotEventResponse[]>("events/hot");
};
