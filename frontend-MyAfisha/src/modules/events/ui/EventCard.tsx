import type { Event } from "@modules/events/types/event";
import { CalendarRange, Users, MapPin, Wallet, Flame, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@shared/ui/card";
import { Tooltip } from "@shared/ui/tooltip";
import { cn } from "@shared/lib/utils";

const statusStyles = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  past: "bg-slate-50 text-slate-600 border-slate-200",
  declined: "bg-destructive/10 text-destructive border-destructive/30"
} as const;

interface EventCardProps {
  event: Event;
}

const formatDate = (dateString: string, locale: string): string => {
  const date = new Date(dateString);
  const localeMap: Record<string, string> = { ru: "ru-RU", en: "en-US", de: "de-DE" };
  return date.toLocaleDateString(localeMap[locale] || "ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const useCountdown = (targetIso: string) => {
  const calc = () => {
    const diff = new Date(targetIso).getTime() - Date.now();
    if (diff <= 0) return { h: 0, m: 0, s: 0 };
    const totalSec = Math.floor(diff / 1000);
    return {
      h: Math.floor(totalSec / 3600),
      m: Math.floor((totalSec % 3600) / 60),
      s: totalSec % 60
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return time;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const EventCard = ({ event }: EventCardProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2) || "ru";
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const countdown = useCountdown(event.startDate);

  const handleCardClick = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(`/events/${event.id}`);
  };

  const tooltipContent = (
    <div className='space-y-2'>
      <div className='font-semibold text-base'>{event.title}</div>
      {event.shortDescription && (
        <div className='text-sm text-muted-foreground'>{event.shortDescription}</div>
      )}
      <div className='space-y-1 text-xs'>
        <div className='flex items-center gap-2'>
          <CalendarRange className='h-3 w-3' />
          <span>
            <strong>{t("eventCard.start")}:</strong> {formatDate(event.startDate, locale)}
          </span>
        </div>
        <div className='flex items-center gap-2'>
          <CalendarRange className='h-3 w-3' />
          <span>
            <strong>{t("eventCard.end")}:</strong> {formatDate(event.endDate, locale)}
          </span>
        </div>
        {event.location && (
          <div className='flex items-center gap-2'>
            <MapPin className='h-3 w-3' />
            <span>{event.location}</span>
          </div>
        )}
        {event.paymentInfo && (
          <div className='flex items-center gap-2'>
            <Wallet className='h-3 w-3' />
            <span>{event.paymentInfo}</span>
          </div>
        )}
        <div className='pt-1 border-t'>
          <span className='text-xs opacity-80'>{event.description}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Tooltip content={tooltipContent}>
        <div onClick={handleCardClick} className='block h-full cursor-pointer'>
          <Card className='group flex h-full flex-col overflow-hidden rounded-xl border-2 bg-card shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl'>
            <div className='relative h-48 overflow-hidden'>
              {!imageLoaded || imageError ? (
                <div className='absolute inset-0 animate-pulse bg-muted' />
              ) : null}
              {!imageError && (
                <img
                  src={event.imageUrl || "/placeholder.svg"}
                  alt=''
                  className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                />
              )}

              <div className='absolute left-4 top-4 flex flex-wrap gap-2'>
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[event.status]}`}
                >
                  <span className='h-2 w-2 rounded-full bg-current opacity-70' />
                  {t(`eventStatus.${event.status}`)}
                </div>
                {event.isHot && (
                  <div className='flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white shadow'>
                    <Flame className='h-3 w-3' />
                    {t("eventCard.hot")}
                  </div>
                )}
              </div>
              {event.isHot && (countdown.h > 0 || countdown.m > 0 || countdown.s > 0) && (
                <div className='absolute bottom-2 right-3 font-mono text-sm font-bold text-white drop-shadow'>
                  <Clock className='mr-0.5 inline h-3 w-3' />
                  {countdown.h > 0 ? `${pad(countdown.h)}:` : ""}
                  {pad(countdown.m)}:{pad(countdown.s)}
                </div>
              )}
              {event.isOrganizer && (
                <div className='absolute right-4 top-4 rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800'>
                  {t("eventCard.yourEvent")}
                </div>
              )}
            </div>

            <CardHeader className='space-y-2'>
              <CardTitle className='text-lg leading-tight'>{event.title}</CardTitle>
            </CardHeader>

            <CardContent className='space-y-3'>
              <div className='space-y-2 text-sm'>
                <div className='flex items-center gap-2 text-muted-foreground'>
                  <CalendarRange className='h-4 w-4 flex-shrink-0' />
                  <div className='flex flex-col'>
                    <span className='text-xs text-muted-foreground/70'>{t("eventCard.start")}</span>
                    <span>{formatDate(event.startDate, locale)}</span>
                  </div>
                </div>
                <div className='flex items-center gap-2 text-muted-foreground'>
                  <CalendarRange className='h-4 w-4 flex-shrink-0' />
                  <div className='flex flex-col'>
                    <span className='text-xs text-muted-foreground/70'>{t("eventCard.end")}</span>
                    <span>{formatDate(event.endDate, locale)}</span>
                  </div>
                </div>
              </div>
              <div className='space-y-1'>
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <Users className='h-4 w-4 flex-shrink-0' />
                  <span>
                    {event.participantsCount}
                    {event.participantsLimit ? ` / ${event.participantsLimit}` : ""} {t("eventCard.participants")}
                  </span>
                </div>
                {event.isHot && event.fillPercent != null && event.participantsLimit && (
                  <div className='space-y-0.5'>
                    <div className='flex justify-between text-xs'>
                      <span className='text-muted-foreground'>{t("eventCard.filled")}</span>
                      <span className='font-medium text-orange-500'>{Math.round(event.fillPercent)}%</span>
                    </div>
                    <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          event.fillPercent >= 90 ? "bg-red-500" : event.fillPercent >= 70 ? "bg-orange-400" : "bg-yellow-400"
                        )}
                        style={{ width: `${Math.min(event.fillPercent, 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </Tooltip>
    </>
  );
};
