import { api } from "@shared/api/instance";
import type { EventResponse } from "./getEvents";

export interface RecommendedEventResponse extends EventResponse {
  relevanceScore: number;
  matchedInterests: string[];
}

export const getRecommendedEvents = async () => {
  return api.get<RecommendedEventResponse[]>("events/recommended");
};
