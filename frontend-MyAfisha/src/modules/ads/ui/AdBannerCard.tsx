import type { AdBanner } from "@modules/ads/api/requests/getAds";
import { recordAdImpression } from "@modules/ads/api/requests/getAds";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";
import { Megaphone, ExternalLink } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getImageUrl } from "@shared/lib/imageUrl";

const IMPRESSION_VIEWABILITY_MS = 1000;
const IMPRESSION_THRESHOLD = 0.5;

const recordedImpressions = new Set<string>();

function getOrCreateSessionId(): string {
  const key = "afisha_ad_session";
  let sid = sessionStorage.getItem(key);
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem(key, sid);
  }
  return sid;
}

function useAdViewability(bannerId: string, onImpression: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasRecorded, setHasRecorded] = useState(false);

  const record = useCallback(() => {
    if (recordedImpressions.has(bannerId)) return;
    recordedImpressions.add(bannerId);
    setHasRecorded(true);
    onImpression();
  }, [bannerId, onImpression]);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasRecorded) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting && entry.intersectionRatio >= IMPRESSION_THRESHOLD) {
          timerRef.current = setTimeout(() => {
            timerRef.current = null;
            record();
          }, IMPRESSION_VIEWABILITY_MS);
        } else {
          if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
          }
        }
      },
      { threshold: IMPRESSION_THRESHOLD }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [hasRecorded, record]);

  return ref;
}

interface AdBannerCardProps {
  banner: AdBanner;
}

export const AdBannerCard = ({ banner }: AdBannerCardProps) => {
  const { t } = useTranslation();

  const handleImpression = useCallback(() => {
    const sessionId = getOrCreateSessionId();
    recordAdImpression(banner.id, sessionId).catch(() => {});
  }, [banner.id]);

  const viewabilityRef = useAdViewability(banner.id, handleImpression);

  const clickUrl = `/api/ads/${banner.id}/click?redirect=${encodeURIComponent(banner.linkURL)}`;

  return (
    <div ref={viewabilityRef} className="block h-full">
      <a
        href={clickUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full cursor-pointer"
      >
        <Card
          className="group flex h-full flex-col overflow-hidden rounded-xl border-2 bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl"
        >
          <div className="relative h-48 overflow-hidden">
            <img
              src={getImageUrl(banner.imageURL) || "/placeholder.svg"}
              alt={banner.title || t("nav.ads")}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              <Megaphone className="h-3 w-3 opacity-70" />
              {t("ads.adLabel", "Реклама")}
            </div>
          </div>
          <CardHeader className="space-y-2 pb-2">
            <CardTitle className="text-lg leading-tight line-clamp-2">
              {banner.title || t("ads.titlePlaceholder")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <ExternalLink className="h-4 w-4 flex-shrink-0" />
              {t("ads.clickToOpen", "Перейти по ссылке")}
            </p>
          </CardContent>
        </Card>
      </a>
    </div>
  );
};
