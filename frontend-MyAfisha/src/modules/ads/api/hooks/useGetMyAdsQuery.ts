import { useQuery } from "@tanstack/react-query";
import { getMyAds } from "../requests/getAds";

export const useGetMyAdsQuery = () => {
  return useQuery({
    queryKey: ["ads", "my"],
    queryFn: () => getMyAds(),
    staleTime: 30_000,
  });
};
