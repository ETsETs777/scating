import type { AxiosRequestConfig } from "axios";

import { api } from "@shared/api/instance";

export interface PromotionPackage {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  description: string;
}

export const getPromotionPackages = ({ config }: { config?: AxiosRequestConfig } = {}) =>
  api.get<PromotionPackage[]>("promotion/packages", config);
