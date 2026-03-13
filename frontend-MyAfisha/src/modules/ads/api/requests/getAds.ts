import { api } from "@shared/api/instance";

export interface AdBanner {
  id: string;
  imageURL: string;
  linkURL: string;
  title: string;
  targetImpressions: number;
  impressions: number;
  clicks: number;
  price: number;
  status?: string;
}

export const getAds = async () => {
  const res = await api.get<AdBanner[]>("ads");
  return res;
};

export const recordAdImpression = (id: string, sessionId?: string) =>
  api.post(`ads/${id}/impression`, sessionId ? { sessionId } : {});

export const recordAdClick = (id: string) =>
  api.post(`ads/${id}/click`);

export const getMyAds = async () => {
  const res = await api.get<AdBanner[]>("ads/my");
  return res;
};
