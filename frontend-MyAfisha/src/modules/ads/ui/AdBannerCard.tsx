import type { AdBanner } from "@modules/ads/api/requests/getAds";
import { recordAdClick, recordAdImpression } from "@modules/ads/api/requests/getAds";
import { Megaphone } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getImageUrl } from "@shared/lib/imageUrl";

interface AdBannerCardProps {
  banner: AdBanner;
}

export const AdBannerCard = ({ banner }: AdBannerCardProps) => {
  const { t } = useTranslation();
  useEffect(() => {
    recordAdImpression(banner.id).catch(() => {});
  }, [banner.id]);

  const handleClick = () => {
    recordAdClick(banner.id).catch(() => {});
    window.open(banner.linkURL, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      onClick={handleClick}
      className='group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border-2 border-dashed border-primary/40 bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl'
    >
      <div className='relative h-48 overflow-hidden'>
        <img
          src={getImageUrl(banner.imageURL) || "/placeholder.svg"}
          alt={banner.title || t("nav.ads")}
          className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
        />
        <div className='absolute left-4 top-4 flex items-center gap-1 rounded-full bg-primary/90 px-2 py-0.5 text-xs font-medium text-primary-foreground'>
          <Megaphone className='h-3 w-3' />
          {t("ads.adLabel", "Реклама")}
        </div>
      </div>
      <div className='flex flex-1 flex-col justify-center p-4'>
        <p className='text-sm font-medium leading-tight line-clamp-2'>
          {banner.title || t("ads.titlePlaceholder")}
        </p>
      </div>
    </div>
  );
};
