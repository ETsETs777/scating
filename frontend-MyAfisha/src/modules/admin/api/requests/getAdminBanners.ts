import { api } from "@shared/api/instance";

export interface AdminBannerItem {
  id: string;
  advertiserId: string;
  imageURL: string;
  linkURL: string;
  title: string;
  targetImpressions: number;
  price: number;
  impressions: number;
  clicks: number;
  status: string;
  createdAt: string;
  rejectionReason?: string;
  approvedAt?: string;
}

export const getAdminBanners = async (status?: string) => {
  return api.get<AdminBannerItem[]>("admin/banners", {
    params: status ? { status } : {}
  });
};

export const approveBanner = async (id: string) => {
  return api.post<{ ok: boolean; status: string }>(`admin/banners/${id}/approve`);
};

export const rejectBanner = async (id: string, reason: string) => {
  return api.post<{ ok: boolean; status: string }>(`admin/banners/${id}/reject`, { reason });
};
