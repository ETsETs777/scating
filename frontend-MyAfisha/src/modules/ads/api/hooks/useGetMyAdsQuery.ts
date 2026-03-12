import { useQuery } from "@tanstack/react-query";
import { getMyAds } from "../requests/getAds";

export const useGetMyAdsQuery = () => useQuery({
    queryKey: ["ads", "my"],
    queryFn: () => getMyAds(),
    staleTime: 30_000,
  });
