import { api } from "@shared/api/instance";

export interface AdvertiserRequestStatusResponse {
  hasRequest: boolean;
  id?: string;
  status?: "pending" | "approved" | "rejected";
  comment?: string;
  adminComment?: string;
  createdAt?: string;
}

export const createAdvertiserRequest = async (comment: string) => {
  return api.post<{ id: string; status: string; createdAt: string }>("advertiser/request", { comment });
};

export const getAdvertiserRequestStatus = async () => {
  return api.get<AdvertiserRequestStatusResponse>("advertiser/request/status");
};
