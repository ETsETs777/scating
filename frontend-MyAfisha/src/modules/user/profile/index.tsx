import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Calendar,
  Camera,
  ChevronRight,
  Heart,
  Hash,
  Loader2,
  Mail,
  Megaphone,
  Pencil,
  Phone,
  Shield,
  Sparkles,
  Ticket,
  User as UserIcon
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { Badge } from "@shared/ui/badge";
import { toast } from "@shared/lib/hooks/use-toast";
import { cn } from "@shared/lib/utils";
import { LogoutButton } from "@modules/auth";
import { BecomeAdvertiserDialog } from "@shared/ui/BecomeAdvertiserDialog";

import { useGetProfileQuery } from "../api/hooks/useGetProfileQuery";
import { getAvatarUrl } from "../types";
import { EditProfileDialog } from "./_components/EditProfileDialog";
import { ProfileSkeleton } from "./ProfileSkeleton";
import { useUpdateProfileWithAvatarMutation } from "../api/hooks/useUpdateProfileMutation";
import { getImageUrl } from "@shared/lib/imageUrl";
import { useGetEventsQuery } from "@modules/events/api/hooks/useGetEventsQuery";
import { getMyAds } from "@modules/ads/api/requests/getAds";
import { useGetAdvertiserRequestStatusQuery } from "@modules/ads/api/hooks/useAdvertiserRequest";
import { getAdvertiserRequests } from "@modules/admin/api/requests/getAdvertiserRequests";
import { getAdminBanners } from "@modules/admin/api/requests/getAdminBanners";
import { Breadcrumbs } from "@shared/ui/Breadcrumbs";
import { PATHS } from "@shared/constants";

export const ProfilePage = () => {
  const { t, i18n } = useTranslation();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isBecomeAdvertiserOpen, setIsBecomeAdvertiserOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateProfileWithAvatarMutation = useUpdateProfileWithAvatarMutation();
  const { data, isPending, refetch } = useGetProfileQuery({});
  const userData = data?.data;
  const userRole = userData?.role?.toLowerCase();
  const isAdmin = userRole === "администратор" || userRole === "admin";
  const isAdvertiser = userRole === "рекламодатель" || userRole === "advertiser";

  const { data: myEventsData } = useGetEventsQuery({
    params: { tab: "my", page: 1, limit: 1 },
    options: { retry: false }
  });
  const { data: pastEventsData } = useGetEventsQuery({
    params: { tab: "past", page: 1, limit: 1 },
    options: { retry: false }
  });
  const { data: pendingRequestsData } = useQuery({
    queryKey: ["adminAdvertiserRequests", "pending"],
    queryFn: () => getAdvertiserRequests("pending"),
    enabled: isAdmin
  });
  const { data: pendingBannersData } = useQuery({
    queryKey: ["adminBanners", "pending_review"],
    queryFn: () => getAdminBanners("pending_review"),
    enabled: isAdmin
  });
  const { data: myAdsData } = useQuery({
    queryKey: ["ads", "my"],
    queryFn: () => getMyAds(),
    enabled: isAdvertiser
  });
  const { data: advertiserStatusData } = useGetAdvertiserRequestStatusQuery();

  const myEventsCount = (myEventsData?.data as any)?.pagination?.total ?? (myEventsData?.data as any)?.Pagination?.total ?? 0;
  const pastEventsCount = (pastEventsData?.data as any)?.pagination?.total ?? (pastEventsData?.data as any)?.Pagination?.total ?? 0;
  const pendingRequestsCount = Array.isArray(pendingRequestsData?.data) ? pendingRequestsData.data.length : 0;
  const pendingBannersCount = Array.isArray(pendingBannersData?.data) ? pendingBannersData.data.length : 0;
  const myAds = Array.isArray(myAdsData?.data) ? myAdsData.data : [];
  const adsBannersCount = myAds.length;
  const adsActiveCount = myAds.filter((b) => b.status === "active").length;
  const adsTotalImpressions = myAds.reduce((sum, b) => sum + (b.impressions ?? 0), 0);
  const adsTotalClicks = myAds.reduce((sum, b) => sum + (b.clicks ?? 0), 0);
  const hasPendingAdvertiserRequest = advertiserStatusData?.status === "pending";
  const interestsCount = userData?.interests?.length ?? 0;

  if (isPending) {
    return <ProfileSkeleton />;
  }
  
  const getFullName = () => {
    if (userData?.fullName) return userData.fullName;
    const firstName = userData?.firstName?.trim() || "";
    const secondName = userData?.secondName?.trim() || "";
    if (firstName && secondName) return `${firstName} ${secondName}`;
    if (firstName) return firstName;
    if (secondName) return secondName;
    return t("profile.role.user");
  };
  const fullName = getFullName();
  const locale = i18n.language?.slice(0, 2) || "ru";
  const localeMap: Record<string, string> = { ru: "ru-RU", en: "en-US", de: "de-DE" };

  const formatDate = (dateString?: string) => {
    if (!dateString) return t("profile.notSpecified");
    try {
      return new Date(dateString).toLocaleDateString(localeMap[locale] || "ru-RU", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    } catch {
      return dateString;
    }
  };

  const getRoleLabel = (role?: string) => {
    if (!role) return t("profile.role.user");
    const roleLower = role.toLowerCase();
    if (roleLower === "администратор" || roleLower === "admin" || roleLower === "админ") return t("profile.role.admin");
    if (roleLower === "рекламодатель" || roleLower === "advertiser") return t("profile.role.advertiser");
    return t("profile.role.user");
  };

  const handleAvatarUpload = async (file: File) => {
    try {
      setIsUploadingAvatar(true);
      await updateProfileWithAvatarMutation.mutateAsync({
        params: {
          file,
          fullName: fullName || userData?.fullName
        }
      });

      toast({
        title: t("toast.avatarUpdated"),
        description: t("toast.avatarUpdatedDesc")
      });
      await refetch();
    } catch (error: any) {
      const backendError = error?.response?.data?.error || error?.response?.data?.message;
      const errorMessage = backendError || t("toast.avatarError");
      const avatarRequirements = "Формат: JPEG, PNG, GIF, WebP. Размер: до 5 МБ";
      console.error("[Avatar upload error]", {
        message: errorMessage,
        requirements: avatarRequirements,
        fileSize: file?.size,
        fileType: file?.type,
        fileName: file?.name,
        status: error?.response?.status,
        response: error?.response?.data
      });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: t("common.error"),
        description: errorMessage.includes("формат") || errorMessage.includes("размер") ? errorMessage : `${errorMessage}. ${avatarRequirements}`
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const AVATAR_FORMAT = "JPEG, PNG, GIF, WebP";
    const AVATAR_MAX_MB = 5;

    if (!file.type.startsWith("image/")) {
      const msg = `${t("toast.selectImage")}. Предпочтительный формат: ${AVATAR_FORMAT}. Макс. размер: ${AVATAR_MAX_MB} МБ`;
      console.error("[Avatar validation]", { error: "Invalid file type", fileType: file.type, requirements: { format: AVATAR_FORMAT, maxSizeMB: AVATAR_MAX_MB } });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: t("common.error"),
        description: msg
      });
      return;
    }

    if (file.size > AVATAR_MAX_MB * 1024 * 1024) {
      const msg = `${t("toast.fileTooBig")} (${AVATAR_MAX_MB} МБ). Формат: ${AVATAR_FORMAT}`;
      console.error("[Avatar validation]", { error: "File too large", fileSize: file.size, maxSizeBytes: AVATAR_MAX_MB * 1024 * 1024, format: AVATAR_FORMAT });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: t("common.error"),
        description: msg
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    await handleAvatarUpload(file);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const currentAvatarUrl = avatarPreview || getAvatarUrl(userData);
  const roleLabel = getRoleLabel(userData?.role);

  return (
    <div className='min-h-screen'>
      <div className='bg-gradient-to-b from-primary/10 via-background to-background pb-8 pt-6'>
        <div className='container mx-auto px-3 sm:px-4'>
          <Breadcrumbs items={[{ label: "Афиша", href: "/" }, { label: t("profile.title") }]} className="mb-2" />
          <p className='mb-1 text-sm font-medium uppercase tracking-wider text-primary'>{t("profile.title")}</p>
          <div className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'>
            <div className='flex items-center gap-4'>
              <div
                onClick={handleAvatarClick}
                title={t("toast.avatarHint", "Формат: JPEG, PNG, GIF, WebP. Макс. 5 МБ")}
                className={cn(
                  "group relative h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl ring-2 ring-primary/20 transition-all hover:ring-primary/50",
                  isUploadingAvatar && "opacity-50"
                )}
              >
                {currentAvatarUrl ? (
                  <img
                    src={getImageUrl(currentAvatarUrl)}
                    alt={fullName}
                    className='h-full w-full object-cover transition-opacity group-hover:opacity-90'
                  />
                ) : (
                  <div className='flex h-full w-full items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary/20'>
                    <UserIcon className='h-10 w-10 text-primary' />
                  </div>
                )}
                <div className='absolute inset-0 flex items-center justify-center rounded-2xl bg-black/50 opacity-0 transition-opacity group-hover:opacity-100'>
                  {isUploadingAvatar ? (
                    <Loader2 className='h-6 w-6 animate-spin text-white' />
                  ) : (
                    <Camera className='h-6 w-6 text-white' />
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleAvatarChange}
                  className='hidden'
                />
              </div>
              <div>
                <h1 className='text-2xl font-bold sm:text-3xl'>{fullName}</h1>
                <p className='mt-0.5 text-muted-foreground'>{userData?.mail || t("profile.emailNotSpecified")}</p>
                <Badge
                  variant={roleLabel === t("profile.role.admin") ? "default" : roleLabel === t("profile.role.advertiser") ? "secondary" : "outline"}
                  className='mt-2'
                >
                  {roleLabel}
                </Badge>
              </div>
            </div>
            <Button onClick={() => setIsEditDialogOpen(true)} variant='outline' className='gap-2 self-start'>
              <Pencil className='h-4 w-4' />
              {t("profile.edit")}
            </Button>
          </div>

          {(myEventsCount > 0 || pastEventsCount > 0 || interestsCount > 0) && (
            <Card className='mt-6 rounded-xl border-primary/10 bg-primary/5'>
              <CardHeader className='pb-2'>
                <CardTitle className='flex items-center gap-2 text-base'>
                  <BarChart3 className='h-5 w-5 text-primary' />
                  {t("profile.activity")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='flex flex-wrap gap-6'>
                  <div className='flex items-center gap-2'>
                    <Ticket className='h-4 w-4 text-primary' />
                    <span className='text-sm text-muted-foreground'>{t("profile.eventsWithYou")}:</span>
                    <span className='font-semibold'>{myEventsCount}</span>
                  </div>
                  {pastEventsCount > 0 && (
                    <div className='flex items-center gap-2'>
                      <Calendar className='h-4 w-4 text-primary' />
                      <span className='text-sm text-muted-foreground'>{t("profile.pastEvents")}:</span>
                      <span className='font-semibold'>{pastEventsCount}</span>
                    </div>
                  )}
                  {interestsCount > 0 && (
                    <div className='flex items-center gap-2'>
                      <Heart className='h-4 w-4 text-primary' />
                      <span className='font-semibold'>{t("profile.interestsCount", { count: interestsCount })}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <Link to={PATHS.TICKETS}>
              <Card className='h-full rounded-xl transition-colors hover:border-primary/40 hover:bg-primary/5'>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("profile.myTickets")}</CardTitle>
                  <Ticket className='h-4 w-4 text-primary' />
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{myEventsCount}</div>
                  <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                    {t("profile.eventsWithYou")}
                    <ChevronRight className='h-3 w-3' />
                  </p>
                  {pastEventsCount > 0 && (
                    <p className='mt-1 text-xs text-muted-foreground'>
                      {t("profile.pastEvents")}: {pastEventsCount}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
            <Link to='/'>
              <Card className='h-full rounded-xl transition-colors hover:border-primary/40 hover:bg-primary/5'>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("profile.events")}</CardTitle>
                  <Calendar className='h-4 w-4 text-primary' />
                </CardHeader>
                <CardContent>
                  <p className='text-sm font-medium'>{t("profile.findEvents")}</p>
                  <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                    {t("profile.eventsFeed")}
                    <ChevronRight className='h-3 w-3' />
                  </p>
                  {!isAdvertiser && !hasPendingAdvertiserRequest && (
                    <Button
                      variant='link'
                      size='sm'
                      className='mt-2 h-auto p-0 text-primary'
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsBecomeAdvertiserOpen(true);
                      }}
                    >
                      {t("profile.becomeAdvertiser")} →
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Link>
            <Link to='/'>
              <Card className='h-full rounded-xl transition-colors hover:border-primary/40 hover:bg-primary/5'>
                <CardHeader className='flex flex-row items-center justify-between pb-2'>
                  <CardTitle className='text-sm font-medium text-muted-foreground'>{t("profile.promotion")}</CardTitle>
                  <Sparkles className='h-4 w-4 text-primary' />
                </CardHeader>
                <CardContent>
                  <p className='text-sm font-medium'>{t("profile.promotionDesc")}</p>
                  <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                    {t("profile.promotionHint")}
                    <ChevronRight className='h-3 w-3' />
                  </p>
                </CardContent>
              </Card>
            </Link>
            {isAdmin && (
              <Link to={PATHS.ADMIN}>
                <Card className='h-full rounded-xl border-primary/30 transition-colors hover:border-primary/50 hover:bg-primary/5'>
                  <CardHeader className='flex flex-row items-center justify-between pb-2'>
                    <CardTitle className='text-sm font-medium text-muted-foreground'>{t("profile.adminPanel")}</CardTitle>
                    <div className='flex items-center gap-1'>
                      {(pendingRequestsCount > 0 || pendingBannersCount > 0) && (
                        <Badge variant='destructive' className='text-xs'>
                          {pendingRequestsCount > 0 && t("profile.pendingRequests", { count: pendingRequestsCount })}
                          {pendingRequestsCount > 0 && pendingBannersCount > 0 && " · "}
                          {pendingBannersCount > 0 && t("profile.pendingBanners", { count: pendingBannersCount })}
                        </Badge>
                      )}
                      <Shield className='h-4 w-4 text-primary' />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className='text-sm font-medium'>{t("profile.management")}</p>
                    <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                      {t("profile.users")}, {t("profile.eventsCount")}
                      <ChevronRight className='h-3 w-3' />
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )}
            {isAdvertiser && (
              <Link to={PATHS.ADVERTISER}>
                <Card className='h-full rounded-xl border-primary/30 transition-colors hover:border-primary/50 hover:bg-primary/5'>
                  <CardHeader className='flex flex-row items-center justify-between pb-2'>
                    <CardTitle className='text-sm font-medium text-muted-foreground'>{t("profile.ads")}</CardTitle>
                    <Megaphone className='h-4 w-4 text-primary' />
                  </CardHeader>
                  <CardContent>
                    <p className='text-sm font-medium'>{t("profile.myBanners")}</p>
                    <p className='flex items-center gap-1 text-xs text-muted-foreground'>
                      {t("profile.advertiserCabinet")}
                      <ChevronRight className='h-3 w-3' />
                    </p>
                    {(adsBannersCount > 0 || adsTotalImpressions > 0 || adsTotalClicks > 0) && (
                      <div className='mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground'>
                        <span>{t("profile.bannersCount", { count: adsBannersCount })}</span>
                        {adsActiveCount > 0 && (
                          <Badge variant='secondary' className='text-xs'>
                            {adsActiveCount} {t("ads.active")}
                          </Badge>
                        )}
                        {adsTotalImpressions > 0 && (
                          <span>
                            {adsTotalImpressions.toLocaleString()} {t("profile.impressions")}
                          </span>
                        )}
                        {adsTotalClicks > 0 && (
                          <span>
                            {adsTotalClicks.toLocaleString()} {t("profile.clicks")}
                          </span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className='container mx-auto px-3 sm:px-4 -mt-4'>
      <div className='mx-auto max-w-2xl'>
        <Card>
          <CardHeader>
            <CardTitle className='text-lg'>{t("profile.accountInfo")}</CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              {(userData?.fullName || (userData?.firstName?.trim() || userData?.secondName?.trim())) && (
                <div className='flex items-center gap-3'>
                  <UserIcon className='h-5 w-5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>{t("profile.fullName")}</p>
                    <p className='text-sm text-muted-foreground'>{fullName}</p>
                  </div>
                </div>
              )}
              <div className='flex items-center gap-3'>
                <Mail className='h-5 w-5 text-muted-foreground' />
                <div>
                  <p className='text-sm font-medium'>{t("profile.email")}</p>
                  <p className='text-sm text-muted-foreground'>{userData?.mail || t("profile.notSpecified")}</p>
                </div>
              </div>

              {userData?.phone && (
                <div className='flex items-center gap-3'>
                  <Phone className='h-5 w-5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>{t("profile.phone")}</p>
                    <p className='text-sm text-muted-foreground'>{userData.phone}</p>
                  </div>
                </div>
              )}

              {userData?.tag && (
                <div className='flex items-center gap-3'>
                  <Hash className='h-5 w-5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>{t("profile.tag")}</p>
                    <p className='text-sm text-muted-foreground'>{userData.tag}</p>
                  </div>
                </div>
              )}

              {userData?.birthDate && (
                <div className='flex items-center gap-3'>
                  <Calendar className='h-5 w-5 text-muted-foreground' />
                  <div>
                    <p className='text-sm font-medium'>{t("profile.birthDate")}</p>
                    <p className='text-sm text-muted-foreground'>{formatDate(userData.birthDate)}</p>
                  </div>
                </div>
              )}

              {userData?.interests && userData.interests.length > 0 && (
                <div className='flex items-start gap-3 sm:col-span-2'>
                  <Heart className='mt-0.5 h-5 w-5 flex-shrink-0 text-muted-foreground' />
                  <div className='flex-1'>
                    <p className='mb-2 text-sm font-medium'>{t("profile.interests")}</p>
                    <div className='flex flex-wrap gap-2'>
                      {userData.interests.map((interest) => (
                        <Badge key={interest.id} variant='secondary'>
                          {interest.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className='border-t pt-4'>
              <LogoutButton />
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
      {userData && (
        <EditProfileDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          userData={userData}
          onSuccess={() => refetch()}
        />
      )}
      <BecomeAdvertiserDialog open={isBecomeAdvertiserOpen} onOpenChange={setIsBecomeAdvertiserOpen} />
    </div>
  );
};
