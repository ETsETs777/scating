import { api } from "@shared/api/instance";

export interface AdvertiserRequestItem {
  id: string;
  userId: string;
  status: "pending" | "approved" | "rejected";
  comment: string;
  adminComment: string;
  createdAt: string;
  updatedAt: string;
  user: { fullName: string; email: string };
}

export const getAdvertiserRequests = async (status?: string) => {
  return api.get<AdvertiserRequestItem[]>("admin/advertiser-requests", {
    params: status ? { status } : {}
  });
};

export const approveAdvertiserRequest = async (id: string) => {
  return api.post<{ ok: boolean; status: string }>(`admin/advertiser-requests/${id}/approve`);
};

export const rejectAdvertiserRequest = async (id: string, reason: string) => {
  return api.post<{ ok: boolean; status: string }>(`admin/advertiser-requests/${id}/reject`, { reason });
};
