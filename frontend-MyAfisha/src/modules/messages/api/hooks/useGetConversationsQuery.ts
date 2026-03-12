import { useQuery } from "@tanstack/react-query";

import { getConversations } from "../requests/getConversations";

export const useGetConversationsQuery = (settings?: QuerySettings<typeof getConversations>) =>
  useQuery({
    queryKey: ["messages", "conversations"],
    queryFn: () => getConversations({ config: settings?.config }),
    ...settings?.options
  });
