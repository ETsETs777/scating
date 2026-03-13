import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, ImageIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@shared/ui/button";
import { Tooltip } from "@shared/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@shared/ui/dialog";
import { getAdminBanners, approveBanner, rejectBanner } from "../api/requests/getAdminBanners";
import type { AdminBannerItem } from "../api/requests/getAdminBanners";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@shared/lib/hooks/use-toast";
import { getImageUrl } from "@shared/lib/imageUrl";

const statusKeys: Record<string, string> = {
  draft: "ads.draft",
  pending_review: "ads.pendingReview",
  approved: "ads.approved",
  rejected: "ads.rejected",
  active: "ads.statusActive",
  paused: "ads.paused",
  finished: "ads.completed"
};

export const BannersTab = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("pending_review");
  const [rejectModal, setRejectModal] = useState<{ open: boolean; item: AdminBannerItem | null }>({ open: false, item: null });
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["adminBanners", statusFilter],
    queryFn: async () => {
      const res = await getAdminBanners(statusFilter || undefined);
      return res.data;
    }
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveBanner(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBanners"] });
      toast({ title: t("admin.banners.approvedToast") });
    },
    onError: () => toast({ title: t("common.error"), description: t("admin.banners.approveError"), variant: "destructive" })
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectBanner(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminBanners"] });
      setRejectModal({ open: false, item: null });
      setRejectReason("");
      toast({ title: t("admin.banners.rejectedToast"), variant: "destructive" });
    },
    onError: () => toast({ title: t("common.error"), description: t("admin.banners.rejectError"), variant: "destructive" })
  });

  const banners = (Array.isArray(data) ? data : []) as AdminBannerItem[];

  const handleReject = () => {
    if (rejectModal.item && rejectReason.trim()) {
      rejectMutation.mutate({ id: rejectModal.item.id, reason: rejectReason.trim() });
    }
  };

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-3'>
          <div className='rounded-xl bg-primary/20 p-3'>
            <ImageIcon className='h-8 w-8 text-primary' />
          </div>
          <div>
            <h2 className='text-2xl font-bold'>{t("admin.banners.title")}</h2>
            <p className='text-sm text-muted-foreground'>{t("admin.banners.subtitle")}</p>
          </div>
        </div>
        <div className='flex flex-wrap gap-2'>
          {["pending_review", "approved", "active", "rejected"].map((s) => {
            const tooltip =
              s === "approved"
                ? t("admin.banners.approvedTooltip", "Одобрено модератором, ожидает оплаты")
                : s === "active"
                  ? t("admin.banners.activeTooltip", "Оплачено, показывается в ленте")
                  : undefined;
            return (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size='sm'
                onClick={() => setStatusFilter(s)}
                title={tooltip}
              >
                {statusKeys[s] ? t(statusKeys[s]) : s}
              </Button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
        </div>
      ) : banners.length === 0 ? (
        <Card className='border-dashed'>
          <CardContent className='flex flex-col items-center gap-4 py-12'>
            <ImageIcon className='h-12 w-12 text-muted-foreground' />
            <p className='text-muted-foreground'>{t("admin.banners.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {banners.map((b) => (
            <Card key={b.id} className='overflow-hidden transition hover:shadow-lg'>
              <div className='relative aspect-video overflow-hidden bg-muted'>
                <img
                  src={getImageUrl(b.imageURL)}
                  alt={b.title}
                  className='h-full w-full object-cover'
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <div className='absolute right-2 top-2'>
                  {(b.status === "approved" || b.status === "active") ? (
                    <Tooltip
                      content={
                        b.status === "approved"
                          ? t("admin.banners.approvedTooltip", "Одобрено модератором, ожидает оплаты")
                          : t("admin.banners.activeTooltip", "Оплачено, показывается в ленте")
                      }
                    >
                      <div className='rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium'>
                        {statusKeys[b.status] ? t(statusKeys[b.status]) : b.status}
                      </div>
                    </Tooltip>
                  ) : (
                    <div className='rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium'>
                      {statusKeys[b.status] ? t(statusKeys[b.status]) : b.status}
                    </div>
                  )}
                </div>
              </div>
              <CardHeader className='pb-2'>
                <CardTitle className='text-base'>{b.title || t("ads.noTitle")}</CardTitle>
                <a
                  href={b.linkURL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-xs text-primary break-all hover:underline'
                >
                  {b.linkURL}
                </a>
              </CardHeader>
              <CardContent className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  {b.targetImpressions} {t("admin.banners.impressionsShow")} · {b.price} ₽
                </p>
                {b.rejectionReason && (
                  <p className='text-sm text-destructive'>{b.rejectionReason}</p>
                )}
                {b.status === "pending_review" && (
                  <div className='flex gap-2 pt-2'>
                    <Button
                      size='sm'
                      className='gap-1 flex-1'
                      onClick={() => approveMutation.mutate(b.id)}
                      disabled={approveMutation.isPending}
                    >
                      <CheckCircle2 className='h-4 w-4' />
                      {t("admin.banners.approve")}
                    </Button>
                    <Button
                      size='sm'
                      variant='destructive'
                      className='gap-1 flex-1'
                      onClick={() => setRejectModal({ open: true, item: b })}
                    >
                      <XCircle className='h-4 w-4' />
                      {t("admin.banners.reject")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={rejectModal.open} onOpenChange={(o) => !o && setRejectModal({ open: false, item: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.banners.reject")}</DialogTitle>
          </DialogHeader>
          <div className='space-y-2'>
            <label className='text-sm font-medium'>{t("admin.requests.reasonPlaceholder")}</label>
            <Input
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={t("admin.requests.reasonPlaceholder")}
            />
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setRejectModal({ open: false, item: null })}>
              {t("common.cancel")}
            </Button>
            <Button variant='destructive' onClick={handleReject} disabled={!rejectReason.trim() || rejectMutation.isPending}>
              {rejectMutation.isPending ? <Loader2 className='h-4 w-4 animate-spin' /> : t("admin.banners.reject")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
