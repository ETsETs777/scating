import { useGetRecommendedEventsQuery } from "@modules/events/api/hooks/useGetRecommendedEventsQuery";
import type { RecommendedEventResponse } from "@modules/events/api/requests/getRecommendedEvents";
import { Sparkles, CalendarRange, Star } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getImageUrl } from "@shared/lib/imageUrl";
import { cn } from "@shared/lib/utils";

const scoreColor = (score: number) => {
  if (score >= 70) return "text-emerald-500";
  if (score >= 40) return "text-yellow-500";
  return "text-slate-400";
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short"
  });

const RecommendCard = ({ ev, t }: { ev: RecommendedEventResponse; t: (key: string) => string }) => {
  const navigate = useNavigate();
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      onClick={() => navigate(`/events/${ev.id}`)}
      className='group relative flex gap-3 cursor-pointer rounded-xl border bg-card p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md'
    >
      {/* Картинка */}
      <div className='flex-shrink-0 w-20 h-20 overflow-hidden rounded-lg bg-muted'>
        {!imgErr ? (
          <img
            src={getImageUrl(ev.imageURL) || "/placeholder.svg"}
            alt={ev.title}
            className='h-full w-full object-cover group-hover:scale-105 transition duration-300'
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className='h-full w-full flex items-center justify-center text-muted-foreground'>
            <CalendarRange className='h-8 w-8' />
          </div>
        )}
      </div>

      {/* Контент */}
      <div className='flex flex-col justify-between flex-1 min-w-0'>
        <div>
          <p className='text-sm font-semibold leading-tight line-clamp-2'>{ev.title}</p>
          {ev.shortDescription && (
            <p className='mt-0.5 text-xs text-muted-foreground line-clamp-1'>{ev.shortDescription}</p>
          )}
        </div>

        <div className='flex items-center justify-between mt-1'>
          <span className='text-xs text-muted-foreground flex items-center gap-1'>
            <CalendarRange className='h-3 w-3' />
            {formatDate(ev.startDate as unknown as string)}
          </span>

          {/* Оценка релевантности */}
          <span className={cn("flex items-center gap-0.5 text-xs font-bold", scoreColor(ev.relevanceScore))}>
            <Star className='h-3 w-3 fill-current' />
            {ev.relevanceScore > 0 ? `${ev.relevanceScore}%` : t("recommended.popular")}
          </span>
        </div>

        {/* Совпавшие интересы */}
        {ev.matchedInterests && ev.matchedInterests.length > 0 && (
          <div className='mt-1 flex flex-wrap gap-1'>
            {ev.matchedInterests.slice(0, 3).map((name) => (
              <span
                key={name}
                className='inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary'
              >
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface RecommendedEventsProps {
  isAuth: boolean;
}

export const RecommendedEvents = ({ isAuth }: RecommendedEventsProps) => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetRecommendedEventsQuery(isAuth);
  const [collapsed, setCollapsed] = useState(false);

  const events = data?.data ?? [];

  if (!isAuth) return null;
  if (!isLoading && events.length === 0) return null;

  return (
    <section className='space-y-3'>
      <button
        onClick={() => setCollapsed((c) => !c)}
        className='flex w-full items-center justify-between text-left'
      >
        <div className='flex items-center gap-2'>
          <Sparkles className='h-5 w-5 text-primary' />
          <h2 className='text-lg font-bold'>{t("recommended.forYou")}</h2>
          {!isLoading && (
            <span className='rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'>
              {events.length}
            </span>
          )}
        </div>
        <span className='text-xs text-muted-foreground'>{collapsed ? t("recommended.show") : t("recommended.hide")}</span>
      </button>

      {!collapsed && (
        <>
          {isLoading ? (
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {[...Array(3)].map((_, i) => (
                <div key={i} className='h-24 animate-pulse rounded-xl bg-muted' />
              ))}
            </div>
          ) : (
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              {events.map((ev) => (
                <RecommendCard key={ev.id} ev={ev} t={t} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};
