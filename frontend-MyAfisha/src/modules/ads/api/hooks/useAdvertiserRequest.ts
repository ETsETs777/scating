import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createAdvertiserRequest,
  getAdvertiserRequestStatus,
  type AdvertiserRequestStatusResponse
} from "../requests/advertiserRequest";

export const useGetAdvertiserRequestStatusQuery = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ["advertiserRequestStatus"],
    queryFn: async () => {
      const res = await getAdvertiserRequestStatus();
      return res.data as AdvertiserRequestStatusResponse;
    },
    staleTime: 30 * 1000,
    retry: false,
    enabled: options?.enabled !== false,
  });
};

export const useCreateAdvertiserRequestMutation = (options?: {
  onSuccess?: () => void;
  onError?: (err: unknown) => void;
}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (comment: string) => createAdvertiserRequest(comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["advertiserRequestStatus"] });
      options?.onSuccess?.();
    },
    onError: options?.onError
  });
};
