import { useQuery } from "@tanstack/react-query";
import { getRecommendedEvents } from "../requests/getRecommendedEvents";

export const useGetRecommendedEventsQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: ["recommendedEvents"],
    queryFn: () => getRecommendedEvents(),
    enabled,
    staleTime: 120_000
  });
};
