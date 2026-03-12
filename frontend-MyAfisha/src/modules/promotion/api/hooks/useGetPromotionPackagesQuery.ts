import { useQuery } from "@tanstack/react-query";

import { getPromotionPackages } from "../requests/getPromotionPackages";

export const useGetPromotionPackagesQuery = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: ["promotion", "packages"],
    queryFn: () => getPromotionPackages({}).then((r) => r.data),
    ...options
  });
