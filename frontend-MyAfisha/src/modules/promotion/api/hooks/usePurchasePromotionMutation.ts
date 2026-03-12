import { useMutation } from "@tanstack/react-query";

import type { PurchasePromotionParams } from "../requests/purchasePromotion";
import { purchasePromotion } from "../requests/purchasePromotion";

export const usePurchasePromotionMutation = (options?: {
  onSuccess?: (data: { confirmationUrl: string }) => void;
  onError?: (error: Error) => void;
}) =>
  useMutation({
    mutationFn: (params: PurchasePromotionParams) =>
      purchasePromotion({ data: params }).then((r) => r.data),
    ...options
  });
