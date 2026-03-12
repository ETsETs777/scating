import { Megaphone } from "lucide-react";

import { useGetPromotionPackagesQuery } from "../api/hooks/useGetPromotionPackagesQuery";
import { usePurchasePromotionMutation } from "../api/hooks/usePurchasePromotionMutation";
import type { Event } from "@modules/events/types/event";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import { Button } from "@shared/ui/button";
import { useToast } from "@shared/lib/hooks/use-toast";

interface PromotionDialogProps {
  event: Event | null;
  open: boolean;
  onClose: () => void;
}

export const PromotionDialog = ({ event, open, onClose }: PromotionDialogProps) => {
  const { toast } = useToast();
  const { data: packages, isLoading } = useGetPromotionPackagesQuery({ enabled: open });
  const purchaseMutation = usePurchasePromotionMutation({
    onSuccess: (data) => {
      if (data.confirmationUrl) {
        window.location.href = data.confirmationUrl;
      } else {
        toast({ title: "Платёж создан", description: "Перейдите по ссылке для оплаты" });
      }
      onClose();
    },
    onError: (error: Error & { response?: { data?: { error?: string } } }) => {
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: error?.response?.data?.error || error.message
      });
    }
  });

  const handlePurchase = (packageId: string) => {
    if (!event?.id) return;
    const returnUrl = `${window.location.origin}/events/${event.id}?payment=success`;
    const cancelUrl = `${window.location.origin}/events/${event.id}?payment=cancel`;
    purchaseMutation.mutate({
      eventId: event.id,
      packageId: packageId,
      returnUrl,
      cancelUrl
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Megaphone className='h-5 w-5 text-primary' />
            Продвинуть событие
          </DialogTitle>
          <DialogDescription>
            Выберите пакет продвижения для события «{event?.title}». Событие будет отображаться в приоритетных блоках.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className='py-8 text-center text-muted-foreground'>Загрузка пакетов...</div>
        ) : (
          <div className='space-y-3 py-4'>
            {packages?.map((pkg) => (
              <div
                key={pkg.id}
                className='flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50'
              >
                <div>
                  <p className='font-medium'>{pkg.name}</p>
                  <p className='text-sm text-muted-foreground'>{pkg.description}</p>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    {pkg.durationDays} дн.
                  </p>
                </div>
                <div className='flex items-center gap-3'>
                  <span className='font-semibold'>{pkg.price} ₽</span>
                  <Button
                    size='sm'
                    onClick={() => handlePurchase(pkg.id)}
                    disabled={purchaseMutation.isPending}
                  >
                    Выбрать
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Отмена
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
