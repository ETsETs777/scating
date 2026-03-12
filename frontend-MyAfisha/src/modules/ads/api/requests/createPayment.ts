import { api } from "@shared/api/instance";

export interface CreatePaymentParams {
  amount: number;
  paymentType: "subscription" | "ticket" | "promotion" | "ad_banner";
  description?: string;
  relatedID?: string;
  returnUrl?: string;
  cancelUrl?: string;
}

export interface CreatePaymentResponse {
  paymentId: string;
  confirmationUrl: string;
  status: string;
}

export const createPayment = async (params: CreatePaymentParams) => {
  return api.post<CreatePaymentResponse>("payments", params);
};
