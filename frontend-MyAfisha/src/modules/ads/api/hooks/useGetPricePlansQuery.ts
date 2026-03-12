import { useQuery } from "@tanstack/react-query";
import { getPricePlans } from "../requests/getPricePlans";

export const useGetPricePlansQuery = () => {
  return useQuery({
    queryKey: ["pricePlans"],
    queryFn: () => getPricePlans(),
    staleTime: 5 * 60 * 1000
  });
};
