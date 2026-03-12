import { useQuery } from "@tanstack/react-query";

import { getUserById } from "../requests/getUserById";

export const useGetUserByIdQuery = (
  settings?: QuerySettings<typeof getUserById> & {
    params?: { id: string };
  }
) =>
  useQuery({
    queryKey: ["user", settings?.params?.id],
    queryFn: () =>
      getUserById({
        params: { id: settings!.params!.id },
        config: settings?.config
      }),
    enabled: !!settings?.params?.id,
    ...settings?.options
  });
