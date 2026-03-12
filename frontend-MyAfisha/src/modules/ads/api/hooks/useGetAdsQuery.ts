import { useQuery } from "@tanstack/react-query";
import { getAds } from "../requests/getAds";

export const useGetAdsQuery = () => {
  return useQuery({
    queryKey: ["ads"],
    queryFn: () => getAds(),
    staleTime: 60_000,
    retry: false, // 404 не исправится повторной попыткой
  });
};
