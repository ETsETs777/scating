import { useQuery } from "@tanstack/react-query";
import { getHotEvents } from "../requests/getHotEvents";

export const useGetHotEventsQuery = () => {
  return useQuery({
    queryKey: ["hotEvents"],
    queryFn: () => getHotEvents(),
    staleTime: 60_000,
    refetchInterval: 60_000
  });
};
