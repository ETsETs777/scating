import { api } from "@shared/api/instance";

export const submitBannerForReview = async (bannerId: string) => api.post<{ ok: boolean; status: string }>(`ads/${bannerId}/submit`);
