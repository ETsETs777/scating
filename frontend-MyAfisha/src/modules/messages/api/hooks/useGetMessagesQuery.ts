import { useQuery } from "@tanstack/react-query";

import { getMessages } from "../requests/getMessages";

export const useGetMessagesQuery = (
  settings?: QuerySettings<typeof getMessages> & {
    params?: { userId: string };
  }
) =>
  useQuery({
    queryKey: ["messages", "with", settings?.params?.userId],
    queryFn: () =>
      getMessages({
        params: { userId: settings!.params!.userId },
        config: settings?.config
      }),
    enabled: !!settings?.params?.userId,
    ...settings?.options
  });
