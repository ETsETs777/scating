import { useState } from "react";
import { BarChart3, Eye, Megaphone, MousePointer, Plus, Send, CreditCard, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@shared/ui/dialog";
import { useGetMyAdsQuery } from "./api/hooks/useGetMyAdsQuery";
import { useGetPricePlansQuery } from "./api/hooks/useGetPricePlansQuery";
import { createAdBanner } from "./api/requests/createAdBanner";
import { submitBannerForReview } from "./api/requests/submitBanner";
import { createPayment } from "./api/requests/createPayment";
import { getImageUrl } from "@shared/lib/imageUrl";
import { toast } from "@shared/lib/hooks/use-toast";
import { cn } from "@shared/lib/utils";

const statusLabels: Record<string, string> = {
  draft: "ads.draft",
  pending_review: "ads.pendingReview",
  approved: "ads.approved",
  rejected: "ads.rejected",
  active: "ads.statusActive",
  paused: "ads.statusActive",
  finished: "ads.completed"
};

export const AdvertiserPage = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [imageURL, setImageURL] = useState("");
  const [linkURL, setLinkURL] = useState("");
  const [title, setTitle] = useState("");
  const [targetImpressions, setTargetImpressions] = useState(1000);
  const [price, setPrice] = useState(500);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data, refetch, isPending } = useGetMyAdsQuery();
  const { data: plansData } = useGetPricePlansQuery();
  const plans = (plansData?.data ?? []) as { id?: string; name: string; targetImpressions: number; price: number }[];

  const banners = (data?.data ?? []) as {
    id: string;
    imageURL: string;
    linkURL: string;
    title: string;
    targetImpressions: number;
    impressions: number;
    clicks: number;
    price: number;
    status?: string;
    rejectionReason?: string;
  }[];

  const totalImpressions = banners.reduce((s, b) => s + (b.impressions || 0), 0);
  const totalClicks = banners.reduce((s, b) => s + (b.clicks || 0), 0);

  const handlePlanSelect = (value: string) => {
    const plan = plans.find((p) => `${p.targetImpressions}-${p.price}` === value);
    if (plan) {
      setTargetImpressions(plan.targetImpressions);
      setPrice(plan.price);
    }
  };

  const handleSubmit = async (e: React.FormEvent, asDraft: boolean) => {
    e.preventDefault();
    if (!imageURL.trim() || !linkURL.trim()) {
      toast({ title: t("common.error"), description: t("ads.createError"), variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await createAdBanner({
        imageURL: imageURL.trim(),
        linkURL: linkURL.trim(),
        title: title.trim(),
        targetImpressions,
        price,
        submitForReview: !asDraft
      });
      toast({
        title: t("ads.createSuccess"),
        description: asDraft ? "Черновик сохранён" : "Баннер отправлен на модерацию"
      });
      setOpen(false);
      setImageURL("");
      setLinkURL("");
      setTitle("");
      setTargetImpressions(1000);
      setPrice(500);
      refetch();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : t("ads.createFailed");
      toast({ title: t("common.error"), description: String(msg), variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitForReview = async (bannerId: string) => {
    try {
      await submitBannerForReview(bannerId);
      toast({ title: "Отправлено на модерацию" });
      refetch();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : "Ошибка";
      toast({ title: t("common.error"), description: String(msg), variant: "destructive" });
    }
  };

  const handlePay = async (bannerId: string, amount: number) => {
    try {
      const res = await createPayment({
        amount,
        paymentType: "ad_banner",
        description: "Оплата рекламного баннера",
        relatedID: bannerId,
        returnUrl: `${window.location.origin}/advertiser?payment=success`,
        cancelUrl: `${window.location.origin}/advertiser?payment=cancel`
      });
      const url = (res.data as { confirmationUrl?: string })?.confirmationUrl;
      if (url) window.location.href = url;
      else toast({ title: t("common.error"), description: "Не удалось создать платёж", variant: "destructive" });
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
        : "Ошибка";
      toast({ title: t("common.error"), description: String(msg), variant: "destructive" });
    }
  };

  return (
    <div className='min-h-screen'>
      <div className='bg-gradient-to-b from-primary/10 via-background to-background pb-8 pt-6'>
        <div className='container mx-auto px-3 sm:px-4'>
          <div className='mb-6 flex items-center gap-3'>
            <div className='rounded-xl bg-primary/20 p-3'>
              <Megaphone className='h-8 w-8 text-primary' />
            </div>
            <div>
              <h1 className='text-3xl font-bold'>{t("ads.title")}</h1>
              <p className='mt-0.5 text-muted-foreground'>{t("ads.description")}</p>
            </div>
          </div>

          {banners.length > 0 && (
            <div className='grid gap-4 sm:grid-cols-3'>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("ads.impressions")}</CardTitle>
                  <Eye className='h-4 w-4 text-muted-foreground' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{totalImpressions}</div>
                  <p className='text-xs text-muted-foreground'>{t("ads.impressionsTotal")}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("ads.clicks")}</CardTitle>
                  <MousePointer className='h-4 w-4 text-muted-foreground' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{totalClicks}</div>
                  <p className='text-xs text-muted-foreground'>
                    CTR: {totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : 0}%
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("ads.banners")}</CardTitle>
                  <BarChart3 className='h-4 w-4 text-muted-foreground' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{banners.length}</div>
                  <p className='text-xs text-muted-foreground'>{t("ads.active")}</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      <div className='container mx-auto px-3 sm:px-4 -mt-4'>
        <div className='mb-8 flex items-center justify-between'>
          <div>
            <h2 className='text-xl font-semibold'>{t("ads.myBanners")}</h2>
            <p className='mt-0.5 text-sm text-muted-foreground'>{t("ads.createDesc")}</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className='gap-2'>
                <Plus className='h-4 w-4' />
                {t("ads.create")}
              </Button>
            </DialogTrigger>
            <DialogContent className='sm:max-w-lg'>
              <DialogHeader>
                <DialogTitle>{t("ads.newBanner")}</DialogTitle>
              </DialogHeader>
              <form onSubmit={(e) => handleSubmit(e, false)} className='space-y-4'>
                <div>
                  <Label>{t("ads.imageUrl")}</Label>
                  <Input
                    value={imageURL}
                    onChange={(e) => setImageURL(e.target.value)}
                    placeholder='https://example.com/banner.jpg'
                    required
                  />
                </div>
                <div>
                  <Label>{t("ads.linkUrl")}</Label>
                  <Input
                    value={linkURL}
                    onChange={(e) => setLinkURL(e.target.value)}
                    placeholder='https://example.com'
                    required
                  />
                </div>
                <div>
                  <Label>{t("ads.titleOptional")}</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("ads.titlePlaceholder")}
                  />
                </div>
                {plans.length > 0 ? (
                  <div>
                    <Label>{t("ads.selectPlan")}</Label>
                    <select
                      className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                      onChange={(e) => handlePlanSelect(e.target.value)}
                    >
                      <option value=''>{t("ads.selectPlan")}</option>
                      {plans.map((p) => (
                        <option key={`${p.targetImpressions}-${p.price}`} value={`${p.targetImpressions}-${p.price}`}>
                          {p.name} — {p.price} ₽ ({(p.price / (p.targetImpressions / 1000)).toFixed(0)} ₽ {t("ads.pricePer1000")})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label>{t("ads.impressionsCount")}</Label>
                    <Input
                      type='number'
                      min={1}
                      value={targetImpressions}
                      onChange={(e) => setTargetImpressions(parseInt(e.target.value, 10) || 0)}
                    />
                  </div>
                  <div>
                    <Label>{t("ads.price")}</Label>
                    <Input
                      type='number'
                      min={0}
                      step={0.01}
                      value={price}
                      onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div className='flex justify-end gap-2 pt-2'>
                  <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                    {t("common.cancel")}
                  </Button>
                  <Button
                    type='button'
                    variant='secondary'
                    disabled={isSubmitting}
                    onClick={(e) => handleSubmit(e as unknown as React.FormEvent, true)}
                  >
                    {isSubmitting ? <Loader2 className='h-4 w-4 animate-spin' /> : t("ads.saveDraft")}
                  </Button>
                  <Button type='submit' disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className='h-4 w-4 animate-spin' /> : t("ads.submitForReview")}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isPending ? (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {[1, 2, 3].map((i) => (
              <div key={i} className='animate-pulse rounded-xl border bg-muted/30 p-4'>
                <div className='mb-4 h-32 rounded-lg bg-muted' />
                <div className='h-4 w-3/4 rounded bg-muted' />
                <div className='mt-2 flex gap-4'>
                  <div className='h-3 w-1/3 rounded bg-muted' />
                  <div className='h-3 w-1/3 rounded bg-muted' />
                </div>
              </div>
            ))}
          </div>
        ) : banners.length === 0 ? (
          <Card className='border-dashed'>
            <CardContent className='flex flex-col items-center gap-4 py-12'>
              <div className='rounded-full bg-primary/10 p-4'>
                <Megaphone className='h-12 w-12 text-primary' />
              </div>
              <div className='text-center'>
                <h3 className='font-semibold'>{t("ads.empty")}</h3>
                <p className='mt-1 text-sm text-muted-foreground'>{t("ads.emptyDesc")}</p>
              </div>
              <Button onClick={() => setOpen(true)} className='gap-2' size='lg'>
                <Plus className='h-4 w-4' />
                {t("ads.create")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {banners.map((b) => {
              const progress = b.targetImpressions > 0
                ? Math.min(100, (b.impressions / b.targetImpressions) * 100)
                : 0;
              const statusKey = statusLabels[b.status || "draft"] || "ads.draft";
              const statusColor =
                b.status === "draft"
                  ? "bg-slate-500/20 text-slate-600 dark:text-slate-400"
                  : b.status === "pending_review"
                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                    : b.status === "approved"
                      ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      : b.status === "rejected"
                        ? "bg-destructive/20 text-destructive"
                        : b.status === "active" || b.status === "finished"
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground";
              return (
                <Card key={b.id} className='overflow-hidden transition hover:shadow-lg'>
                  <div className='relative aspect-video overflow-hidden'>
                    <img
                      src={getImageUrl(b.imageURL)}
                      alt={b.title}
                      className='h-full w-full object-cover'
                    />
                    <div className={cn("absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium", statusColor)}>
                      {t(statusKey)}
                    </div>
                  </div>
                  <CardHeader className='pb-2'>
                    <CardTitle className='text-base'>{b.title || t("ads.noTitle")}</CardTitle>
                    <CardDescription className='flex items-center gap-4 text-xs'>
                      <span className='flex items-center gap-1'>
                        <Eye className='h-3 w-3' />
                        {b.impressions} / {b.targetImpressions}
                      </span>
                      <span className='flex items-center gap-1'>
                        <MousePointer className='h-3 w-3' />
                        {b.clicks} {t("ads.clicksCount")}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    {(b.status === "active" || b.status === "finished") && (
                      <>
                        <div className='flex justify-between text-sm'>
                          <span className='text-muted-foreground'>{t("ads.progressImpressions")}</span>
                          <span className='font-medium'>{Math.round(progress)}%</span>
                        </div>
                        <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              progress >= 100 ? "bg-muted-foreground/50" : "bg-primary"
                            )}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </>
                    )}
                    {b.rejectionReason && (
                      <p className='text-sm text-destructive'>{b.rejectionReason}</p>
                    )}
                    <p className='text-sm text-muted-foreground'>{t("ads.priceLabel", { price: b.price })}</p>
                    {b.status === "draft" && (
                      <Button
                        size='sm'
                        className='w-full gap-2'
                        onClick={() => handleSubmitForReview(b.id)}
                      >
                        <Send className='h-4 w-4' />
                        {t("ads.submitForReview")}
                      </Button>
                    )}
                    {b.status === "approved" && (
                      <Button
                        size='sm'
                        className='w-full gap-2'
                        onClick={() => handlePay(b.id, b.price)}
                      >
                        <CreditCard className='h-4 w-4' />
                        {t("ads.pay")}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
