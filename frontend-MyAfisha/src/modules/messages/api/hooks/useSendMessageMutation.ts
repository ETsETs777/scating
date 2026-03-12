import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sendMessage } from "../requests/sendMessage";

export const useSendMessageMutation = (
  settings?: MutationSettings<Parameters<typeof sendMessage>[0], Awaited<ReturnType<typeof sendMessage>>>
) => {
  const queryClient = useQueryClient();
  const { onSuccess: userOnSuccess, ...rest } = settings ?? {};
  return useMutation({
    mutationFn: sendMessage,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ["messages", "conversations"] });
      queryClient.invalidateQueries({ queryKey: ["messages", "with", variables.params.receiverId] });
      userOnSuccess?.(data, variables, context);
    },
    ...rest
  });
};
