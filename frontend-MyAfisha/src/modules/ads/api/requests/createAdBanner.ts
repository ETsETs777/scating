import { api } from "@shared/api/instance";

export interface CreateAdBannerParams {
  imageURL: string;
  linkURL: string;
  title?: string;
  targetImpressions: number;
  price: number;
  submitForReview?: boolean;
}

export const createAdBanner = async (params: CreateAdBannerParams) => {
  return api.post<{
    id: string;
    imageURL: string;
    linkURL: string;
    title: string;
    targetImpressions: number;
    price: number;
    impressions: number;
    clicks: number;
  }>("ads", params);
};
