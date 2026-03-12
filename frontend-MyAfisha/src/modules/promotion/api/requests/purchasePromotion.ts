import { api } from "@shared/api/instance";

export interface PurchasePromotionParams {
  eventId: string;
  packageId: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface PurchasePromotionResponse {
  paymentId: string;
  confirmationUrl: string;
  status: string;
}

export const purchasePromotion = ({
  data,
  config
}: {
  data: PurchasePromotionParams;
  config?: RequestConfig;
}) =>
  api.post<PurchasePromotionResponse>("promotion/purchase", data, config);
