import { useQuery } from "@tanstack/react-query";
import { getHotEvents } from "../requests/getHotEvents";

export const useGetHotEventsQuery = () => useQuery({
    queryKey: ["hotEvents"],
    queryFn: () => getHotEvents(),
    staleTime: 60_000,
    refetchInterval: 60_000
  });
