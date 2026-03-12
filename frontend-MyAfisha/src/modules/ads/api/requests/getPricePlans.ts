import { api } from "@shared/api/instance";

export interface AdPricePlan {
  id: string;
  name: string;
  targetImpressions: number;
  price: number;
}

export const getPricePlans = async () => {
  return api.get<AdPricePlan[]>("ads/price-plans");
};
