import { useState } from "react";
import { CheckCircle2, XCircle, Loader2, Megaphone, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@shared/ui/dialog";
import { getAdvertiserRequests, approveAdvertiserRequest, rejectAdvertiserRequest } from "../api/requests/getAdvertiserRequests";
import type { AdvertiserRequestItem } from "../api/requests/getAdvertiserRequests";
import { QuickMessageDialog } from "@modules/messages/ui/QuickMessageDialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@shared/lib/hooks/use-toast";

export const AdvertiserRequestsTab = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [rejectModal, setRejectModal] = useState<{ open: boolean; item: AdvertiserRequestItem | null }>({ open: false, item: null });
  const [messageModal, setMessageModal] = useState<{ open: boolean; item: AdvertiserRequestItem | null }>({ open: false, item: null });
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["adminAdvertiserRequests", statusFilter],
    queryFn: async () => {
      const res = await getAdvertiserRequests(statusFilter || undefined);
      return res.data;
    }
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveAdvertiserRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminAdvertiserRequests"] });
      toast({ title: t("admin.requests.approvedToast") });
    },
    onError: () => toast({ title: t("common.error"), description: t("admin.requests.approveError"), variant: "destructive" })
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectAdvertiserRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminAdvertiserRequests"] });
      setRejectModal({ open: false, item: null });
      setRejectReason("");
      toast({ title: t("admin.requests.rejectedToast"), variant: "destructive" });
    },
    onError: () => toast({ title: t("common.error"), description: t("admin.requests.rejectError"), variant: "destructive" })
  });

  const requests = (Array.isArray(data) ? data : []) as AdvertiserRequestItem[];

  const handleReject = () => {
    if (rejectModal.item && rejectReason.trim()) {
      rejectMutation.mutate({ id: rejectModal.item.id, reason: rejectReason.trim() });
    }
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='rounded-xl bg-primary/20 p-3'>
            <Megaphone className='h-8 w-8 text-primary' />
          </div>
          <div>
            <h2 className='text-2xl font-bold'>{t("admin.requests.title")}</h2>
            <p className='text-sm text-muted-foreground'>{t("admin.requests.subtitle")}</p>
          </div>
        </div>
        <div className='flex gap-2'>
          {["pending", "approved", "rejected"].map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size='sm'
              onClick={() => setStatusFilter(s)}
            >
              {s === "pending" ? t("admin.requests.filterPending") : s === "approved" ? t("admin.requests.filterApproved") : t("admin.requests.filterRejected")}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='h-8 w-8 animate-spin text-muted-foreground' />
        </div>
      ) : requests.length === 0 ? (
        <Card className='border-dashed'>
          <CardContent className='flex flex-col items-center gap-4 py-12'>
            <Megaphone className='h-12 w-12 text-muted-foreground' />
            <p className='text-muted-foreground'>{t("admin.requests.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-4'>
          {requests.map((req) => (
            <Card key={req.id} className='overflow-hidden'>
              <CardHeader className='flex flex-row items-start justify-between gap-4 pb-2'>
                <div>
                  <CardTitle className='text-base'>{req.user?.fullName || "—"}</CardTitle>
                  <p className='text-sm text-muted-foreground'>{req.user?.email}</p>
                  {req.comment && (
                    <p className='mt-2 text-sm text-muted-foreground'>{req.comment}</p>
                  )}
                </div>
                <div className='flex items-center gap-2 flex-shrink-0'>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      req.status === "pending"
                        ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                        : req.status === "approved"
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                          : "bg-destructive/20 text-destructive"
                    }`}
                  >
                    {req.status === "pending" ? t("admin.requests.statusPending") : req.status === "approved" ? t("admin.requests.statusApproved") : t("admin.requests.statusRejected")}
                  </span>
                  <Button
                    size='sm'
                    variant='outline'
                    className='gap-1'
                    onClick={() => setMessageModal({ open: true, item: req })}
                    title={t("admin.requests.messageHint")}
                  >
                    <MessageCircle className='h-4 w-4' />
                    {t("admin.requests.message")}
                  </Button>
                  {req.status === "pending" && (
                    <>
                      <Button
                        size='sm'
                        className='gap-1'
                        onClick={() => approveMutation.mutate(req.id)}
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle2 className='h-4 w-4' />
                        {t("admin.requests.approve")}
                      </Button>
                      <Button
                        size='sm'
                        variant='destructive'
                        className='gap-1'
                        onClick={() => setRejectModal({ open: true, item: req })}
                      >
                        <XCircle className='h-4 w-4' />
                        {t("admin.requests.reject")}
                      </Button>
                    </>
                  )}
                </div>
              </CardHeader>
              {req.adminComment && req.status === "rejected" && (
                <CardContent className='pt-0'>
                  <p className='text-sm text-destructive'>{req.adminComment}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {messageModal.item && (
        <QuickMessageDialog
          open={messageModal.open}
          onClose={() => setMessageModal({ open: false, item: null })}
          receiverId={messageModal.item.userId}
          receiverName={messageModal.item.user?.fullName || messageModal.item.user?.email || "Пользователь"}
          title={t("admin.requests.messageToUser")}
          successDescription={t("admin.requests.messageSent")}
        />
      )}
      <Dialog open={rejectModal.open} onOpenChange={(o) => !o && setRejectModal({ open: false, item: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.requests.reject")}</DialogTitle>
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
              {rejectMutation.isPending ? <Loader2 className='h-4 w-4 animate-spin' /> : t("admin.requests.reject")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
