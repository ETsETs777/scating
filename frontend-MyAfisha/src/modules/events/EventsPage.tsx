import { mapEventResponseToEvent } from "@modules/events/lib/mapEventResponse";
import { useGetEventsQuery } from "@modules/events/api/hooks/useGetEventsQuery";
import { useGetProfileQuery } from "@modules/user/api/hooks/useGetProfileQuery";
import { EventCard } from "@modules/events/ui/EventCard";
import { EventCardSkeleton } from "@modules/events/ui/EventCardSkeleton";
import { AdBannerCard } from "@modules/ads/ui/AdBannerCard";
import { StarsBackground } from "@shared/ui/StarsBackground";
import { useGetAdsQuery } from "@modules/ads/api/hooks/useGetAdsQuery";
import { EventsMap } from "@modules/events/ui/EventsMap";
import { RecommendedEvents } from "@modules/events/ui/RecommendedEvents";
import { updateEventStatuses } from "@modules/events/lib/events-data";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useRef, useState, useEffect, useLayoutEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "@modules/auth/context/AuthContext";
import { cn } from "@shared/lib/utils";
import { Button } from "@shared/ui/button";
import { useGeolocationAuto } from "@shared/lib/hooks/useGeolocation";

type EventTab = "my" | "active" | "past";

const TAB_KEYS: EventTab[] = ["my", "active", "past"];

const buildDateStrip = (startDate: Date, days: number) => Array.from({ length: days }, (_, index) => {
    const nextDate = new Date(startDate);
    nextDate.setDate(startDate.getDate() + index);
    return nextDate;
  });

const getMonthNameShort = (date: Date, locale: string) => {
  const localeMap: Record<string, string> = { ru: "ru-RU", en: "en-US", de: "de-DE" };
  return date.toLocaleDateString(localeMap[locale] || "ru-RU", { month: "long" }).toUpperCase();
};

const isSameDay = (left: Date | null, right: Date | null) => {
  if (!left || !right) return false;
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
};

export const EventsPage = () => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.slice(0, 2) || "ru";
  const [searchParams] = useSearchParams();
  const { isAuth } = useAuth();
  const { position: geoPosition } = useGeolocationAuto();
  const [activeTab, setActiveTab] = useState<EventTab>(isAuth ? "my" : "active");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const searchQuery = searchParams.get("search") || "";
  const [sortBy, setSortBy] = useState<"startDate" | "participantsCount" | "createdAt" | "distance">("startDate");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<HTMLDivElement | null>(null);
  const [dateStrip, setDateStrip] = useState<Date[]>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return buildDateStrip(today, 60);
  });

  useEffect(() => {
    setPage(1);
  }, [activeTab, selectedDate, sortBy, sortOrder, searchQuery]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const formatDateForAPI = (date: Date): string => {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    normalizedDate.setMilliseconds(0);
    normalizedDate.setSeconds(0);
    normalizedDate.setMinutes(0);
    const adjustedDate = new Date(normalizedDate.getTime() - 24 * 60 * 60 * 1000);
    const year = adjustedDate.getFullYear();
    const month = String(adjustedDate.getMonth() + 1).padStart(2, "0");
    const day = String(adjustedDate.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const { data: profileData } = useGetProfileQuery({
    options: { enabled: isAuth, retry: false }
  });
  const currentUserId = profileData?.data?.uid;

  const { data: adsData } = useGetAdsQuery();
  const ads = (adsData?.data ?? []) as { id: string; imageURL: string; linkURL: string; title: string; targetImpressions: number; impressions: number; clicks: number; price: number }[];

  const effectiveSortBy = sortBy === "distance" && !geoPosition ? "startDate" : sortBy;
  const { data: eventsData, isLoading, error: eventsError } = useGetEventsQuery({
    params: {
      tab: activeTab === "my" ? "my" : activeTab === "active" ? "active" : activeTab === "past" ? "past" : "active",
      dateFrom: selectedDate ? formatDateForAPI(selectedDate) : undefined,
      dateTo: selectedDate ? formatDateForAPI(selectedDate) : undefined,
      search: searchQuery || undefined,
      sortBy: effectiveSortBy,
      sortOrder,
      page,
      limit,
      latitude: sortBy === "distance" && geoPosition ? geoPosition.lat : undefined,
      longitude: sortBy === "distance" && geoPosition ? geoPosition.lon : undefined
    },
    options: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  });

  const events = useMemo(() => {
    const responseData = eventsData?.data;
    if (!responseData) return [];
    
    const eventsArray = (responseData as any).data || (responseData as any).Data || [];
    if (!Array.isArray(eventsArray)) return [];
    
    const mappedEvents = eventsArray.map(mapEventResponseToEvent);
    const withOrganizer = mappedEvents.map((ev) => {
      if (currentUserId && ev.organizerId === currentUserId) ev.isOrganizer = true;
      return ev;
    });
    return updateEventStatuses(withOrganizer);
  }, [eventsData, currentUserId]);

  const eventsPagination = (eventsData?.data as any)?.pagination || (eventsData?.data as any)?.Pagination;

  const filteredEvents = events;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const lastDate = dateStrip[dateStrip.length - 1];
          const newDates = buildDateStrip(new Date(lastDate.getTime() + 24 * 60 * 60 * 1000), 30);
          setDateStrip((prev) => [...prev, ...newDates]);
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [dateStrip]);

  const scrollStrip = (direction: "left" | "right") => {
    if (!stripRef.current) return;
    const delta = direction === "left" ? -240 : 240;
    stripRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  const renderDateStrip = () => (
      <div>
        <div className='mb-2 flex items-center justify-end'>
          <div className='flex items-center gap-2'>
            <Button variant='ghost' size='icon' onClick={() => scrollStrip("left")}>
              <ChevronLeft className='h-4 w-4' />
            </Button>
            <Button variant='ghost' size='icon' onClick={() => scrollStrip("right")}>
              <ChevronRight className='h-4 w-4' />
            </Button>
          </div>
        </div>
        <div ref={stripRef} className='scrollbar-hide relative w-full overflow-x-auto overflow-y-hidden pb-2 scroll-smooth'>
          <div className='flex gap-2 min-w-max flex-shrink-0'>
            {dateStrip.map((date, index) => {
              const active = isSameDay(date, selectedDate);
              const localeMap: Record<string, string> = { ru: "ru-RU", en: "en-US", de: "de-DE" };
              const weekday = date
                .toLocaleDateString(localeMap[locale] || "ru-RU", { weekday: "short" })
                .replace(".", "")
                .toUpperCase();
              const dayNum = date.getDay();
              const weekend = dayNum === 0 || dayNum === 6;
              const isFirstOfMonth = date.getDate() === 1;
              const prevDate = index > 0 ? dateStrip[index - 1] : null;
              const showMonthLabel = isFirstOfMonth && prevDate && prevDate.getMonth() !== date.getMonth();

              return (
                <div key={date.toISOString()} className='flex items-center gap-2'>
                  {showMonthLabel && (
                    <div className='text-xs font-medium text-muted-foreground whitespace-nowrap'>
                      {getMonthNameShort(date, locale)} {date.getFullYear()}
                    </div>
                  )}
                  <button
                    type='button'
                    onClick={() => {
                      if (active) {
                        setSelectedDate(null);
                      } else {
                        const normalizedDate = new Date(date);
                        normalizedDate.setHours(0, 0, 0, 0);
                        setSelectedDate(normalizedDate);
                      }
                    }}
                    className={cn(
                      "flex min-w-[56px] sm:min-w-[64px] flex-col items-center rounded-lg px-2 sm:px-3 py-2 text-center text-sm transition touch-manipulation",
                      active
                        ? "bg-primary text-primary-foreground shadow"
                        : "bg-muted/40 hover:bg-muted"
                    )}
                  >
                    <span
                      className={cn(
                        "text-3xl font-semibold",
                        weekend && !active && "text-destructive"
                      )}
                    >
                      {date.getDate()}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] uppercase tracking-tight",
                        weekend && !active && "text-destructive"
                      )}
                    >
                      {weekday}
                    </span>
                  </button>
                </div>
              );
            })}
            <div ref={observerRef} className='min-w-[1px]' />
          </div>
        </div>
      </div>
    );

  const renderFilters = () => (
    <div className='mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='flex items-center gap-2'>
          <select
            value={sortBy === "distance" ? "distance-ASC" : `${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [by, order] = e.target.value.split("-") as [string, "ASC" | "DESC"];
              setSortBy(by as typeof sortBy);
              setSortOrder(order);
              setPage(1);
            }}
            className='h-10 rounded-md border border-input bg-background px-3 py-2 text-base text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          >
            <optgroup label={t("events.sort.byDate")}>
              <option value='startDate-ASC'>{t("events.sort.nearestFirst")}</option>
              <option value='startDate-DESC'>{t("events.sort.latestFirst")}</option>
            </optgroup>
            <optgroup label={t("events.sort.byPopularity")}>
              <option value='participantsCount-DESC'>{t("events.sort.popularFirst")}</option>
              <option value='participantsCount-ASC'>{t("events.sort.withPlacesFirst")}</option>
            </optgroup>
            <optgroup label={t("events.sort.byNewest")}>
              <option value='createdAt-DESC'>{t("events.sort.newFirst")}</option>
              <option value='createdAt-ASC'>{t("events.sort.oldFirst")}</option>
            </optgroup>
            {geoPosition && (
              <optgroup label={t("location.nearby")}>
                <option value='distance-ASC'>{t("events.sort.nearbyFirst")}</option>
              </optgroup>
            )}
          </select>
        </div>
        <div className='flex flex-wrap gap-2'>
          {TAB_KEYS.map((tabKey) => {
            const isActive = tabKey === activeTab;
            return (
              <button
                key={tabKey}
                type='button'
                onClick={() => {
                  setActiveTab(tabKey);
                  setPage(1);
                }}
                className={cn(
                  "rounded-lg border px-4 py-2 text-base font-medium transition",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-muted/40 text-foreground hover:border-primary/50 hover:bg-muted"
                )}
              >
                {tabKey === "my" ? t("events.tabs.myShort") : tabKey === "active" ? t("events.tabs.activeShort") : t("events.tabs.pastShort")}
              </button>
            );
          })}
        </div>
      </div>

      <div className='text-base text-muted-foreground'>
        {eventsPagination && t("events.count", { count: eventsPagination.total })}
      </div>
    </div>
  );

  const renderSkeleton = () => (
    <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
      {Array.from({ length: 8 }).map((_, index) => (
        <EventCardSkeleton key={index} />
      ))}
    </div>
  );

  const emptyKey = `events.empty.${activeTab}` as const;
  const renderEmpty = () => (
    <div className='flex flex-col items-center gap-3 rounded-xl border bg-muted/40 p-10 text-center text-muted-foreground'>
      <CalendarDays className='h-8 w-8' />
      <div className='text-lg font-semibold text-foreground'>{t(emptyKey)}</div>
      <div className='text-sm'>
        {t("events.hint")}
      </div>
    </div>
  );

  const eventsForMap = useMemo(() => events.filter((event) => event.status !== "declined" && event.coordinates), [events]);

  return (
    <div className='min-h-screen'>
      <div className='relative bg-gradient-to-b from-primary/10 via-background to-background pb-12 pt-6 overflow-hidden'>
        <StarsBackground className='h-[320px]' />
        <div className='container relative z-10 mx-auto px-3 sm:px-4'>
          <div className='mb-8 text-center'>
            <p className='mb-2 text-sm font-medium uppercase tracking-wider text-primary'>{t("events.title")}</p>
            <h1 className='text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl'>{t("events.nearby")}</h1>
            <p className='mt-3 max-w-2xl mx-auto text-muted-foreground'>
              {t("events.description")}
            </p>
          </div>
        </div>
      </div>
      <div className='container mx-auto px-3 sm:px-4 -mt-6'>
      <div className='flex flex-col gap-6'>

        <RecommendedEvents isAuth={isAuth} />

        {renderDateStrip()}

        <div>
          {renderFilters()}

          <div className='mt-6'>
            {isLoading ? (
              renderSkeleton()
            ) : eventsError ? (
              <div className='flex flex-col items-center gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-10 text-center'>
                <div className='text-lg font-semibold text-destructive'>{t("events.error")}</div>
                <div className='text-sm text-muted-foreground'>
                  {eventsError instanceof Error ? eventsError.message : t("events.errorDesc")}
                </div>
                <Button
                  variant='outline'
                  onClick={() => window.location.reload()}
                  className='mt-2'
                >
                  {t("events.refresh")}
                </Button>
              </div>
            ) : filteredEvents.length ? (
              <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                {filteredEvents.flatMap((event, index) => {
                  const items: ReactNode[] = [<EventCard key={event.id} event={event} />];
                  if ((index + 1) % 8 === 0 && ads.length > 0) {
                    const adIndex = Math.floor((index + 1) / 8 - 1) % ads.length;
                    const ad = ads[adIndex];
                    if (ad) {
                      items.push(<AdBannerCard key={`ad-${ad.id}-${index}`} banner={ad} />);
                    }
                  }
                  return items;
                })}
              </div>
            ) : (
              renderEmpty()
            )}
          </div>
        </div>

        {eventsPagination && eventsPagination.totalPages > 1 && (
          <div className='mt-6 flex items-center justify-center gap-4'>
            <Button
              variant='outline'
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1 || isLoading}
            >
              {t("events.pagination.prev")}
            </Button>
            <span className='text-sm text-muted-foreground'>
              {t("events.pagination.page", { current: eventsPagination.page, total: eventsPagination.totalPages })}
            </span>
            <Button
              variant='outline'
              onClick={() => setPage((prev) => Math.min(eventsPagination.totalPages, prev + 1))}
              disabled={page === eventsPagination.totalPages || isLoading}
            >
              {t("events.pagination.next")}
            </Button>
          </div>
        )}

            {eventsForMap.length > 0 && (
              <div className='p-4'>
                <h2 className='mb-4 text-lg font-semibold'>{t("events.map")}</h2>
                <EventsMap events={eventsForMap} />
              </div>
            )}
      </div>
      </div>
    </div>
  );
};