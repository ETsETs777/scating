import { useState, useEffect } from "react";
import { Megaphone, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import { Label } from "@shared/ui/label";
import { Textarea } from "@shared/ui/textarea";
import { useAuth } from "@modules/auth/context/AuthContext";
import { useGetAdvertiserRequestStatusQuery } from "@modules/ads/api/hooks/useAdvertiserRequest";
import { useCreateAdvertiserRequestMutation } from "@modules/ads/api/hooks/useAdvertiserRequest";
import { toast } from "@shared/lib/hooks/use-toast";
import { PATHS } from "@shared/constants";

interface BecomeAdvertiserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const BecomeAdvertiserDialog = ({ open, onOpenChange }: BecomeAdvertiserDialogProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [comment, setComment] = useState("");

  const { isAuth } = useAuth();
  const { data: statusData, refetch } = useGetAdvertiserRequestStatusQuery({ enabled: open && isAuth });
  const createMutation = useCreateAdvertiserRequestMutation({
    onSuccess: () => {
      toast({ title: t("advertiserRequest.submitted"), description: t("advertiserRequest.submittedDesc") });
      refetch();
    },
    onError: (err: unknown) => {
      const msg = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : t("common.error");
      toast({ title: t("common.error"), description: String(msg), variant: "destructive" });
    }
  });

  useEffect(() => {
    if (open) refetch();
  }, [open, refetch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(comment);
  };

  const status = statusData?.status;
  const hasRequest = statusData?.hasRequest;

  if (hasRequest && status === "approved") {
    onOpenChange(false);
    navigate(PATHS.ADVERTISER);
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl bg-primary/20 p-3'>
              <Megaphone className='h-8 w-8 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-xl'>{t("advertiserRequest.title")}</DialogTitle>
              <DialogDescription>{t("advertiserRequest.titleDesc")}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {hasRequest && status === "pending" ? (
          <div className='flex flex-col items-center gap-4 py-6'>
            <div className='rounded-full bg-amber-500/20 p-4'>
              <Loader2 className='h-10 w-10 animate-spin text-amber-500' />
            </div>
            <div className='text-center space-y-1'>
              <p className='font-semibold'>{t("advertiserRequest.pending")}</p>
              <p className='text-sm text-muted-foreground'>{t("advertiserRequest.pendingDesc")}</p>
            </div>
          </div>
        ) : hasRequest && status === "rejected" ? (
          <div className='flex flex-col gap-4 py-4'>
            <div className='flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4'>
              <XCircle className='h-8 w-8 flex-shrink-0 text-destructive' />
              <div>
                <p className='font-semibold text-destructive'>{t("advertiserRequest.rejected")}</p>
                {statusData?.adminComment && (
                  <p className='mt-1 text-sm text-muted-foreground'>{statusData.adminComment}</p>
                )}
              </div>
            </div>
            <p className='text-sm text-muted-foreground'>{t("advertiserRequest.rejectedHint")}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-4'>
            <div>
              <Label htmlFor='comment'>{t("advertiserRequest.commentLabel")}</Label>
              <Textarea
                id='comment'
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t("advertiserRequest.commentPlaceholder")}
                className='mt-2 min-h-[100px] resize-none'
                maxLength={500}
              />
              <p className='mt-1 text-xs text-muted-foreground'>{comment.length}/500</p>
            </div>
            <div className='flex justify-end gap-2'>
              <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type='submit' disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    {t("common.loading")}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className='mr-2 h-4 w-4' />
                    {t("advertiserRequest.submit")}
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
