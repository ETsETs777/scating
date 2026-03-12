import { useGetHotEventsQuery } from "@modules/events/api/hooks/useGetHotEventsQuery";
import type { HotEventResponse } from "@modules/events/api/requests/getHotEvents";
import { Flame, Users, Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getImageUrl } from "@shared/lib/imageUrl";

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
  });
  return time;
};

const pad = (n: number) => String(n).padStart(2, "0");

const HotCard = ({ ev, t }: { ev: HotEventResponse; t: (key: string) => string }) => {
  const navigate = useNavigate();
  const countdown = useCountdown(ev.startDate as unknown as string);
  const fillColor =
    ev.fillPercent >= 90
      ? "bg-red-500"
      : ev.fillPercent >= 70
        ? "bg-orange-400"
        : "bg-yellow-400";

  return (
    <div
      onClick={() => navigate(`/events/${ev.id}`)}
      className='relative flex-shrink-0 w-64 cursor-pointer overflow-hidden rounded-xl border border-orange-200 dark:border-orange-800 bg-card shadow-md transition hover:-translate-y-1 hover:shadow-xl'
    >
      <div className='relative h-36 overflow-hidden'>
        <img
          src={getImageUrl(ev.imageURL) || "/placeholder.svg"}
          alt={ev.title}
          className='h-full w-full object-cover'
        />
        <div className='absolute inset-0 bg-gradient-to-t from-black/70 to-transparent' />

        {/* 🔥 Бейдж */}
        <div className='absolute left-3 top-3 flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white shadow'>
          <Flame className='h-3 w-3' />
          {t("hotStrip.hot")}
        </div>

        {/* Обратный отсчёт */}
        <div className='absolute bottom-2 right-3 font-mono text-sm font-bold text-white drop-shadow'>
          <Clock className='inline h-3 w-3 mr-0.5' />
          {countdown.h > 0 ? `${pad(countdown.h)}:` : ""}
          {pad(countdown.m)}:{pad(countdown.s)}
        </div>
      </div>

      <div className='p-3 space-y-2'>
        <p className='text-sm font-semibold leading-tight line-clamp-2'>{ev.title}</p>

        {/* Шкала заполненности */}
        {ev.maxParticipants && (
          <div className='space-y-1'>
            <div className='flex justify-between text-xs text-muted-foreground'>
              <span className='flex items-center gap-1'>
                <Users className='h-3 w-3' />
                {ev.participantsCount} / {ev.maxParticipants}
              </span>
              <span className='font-medium text-orange-500'>{ev.fillPercent}%</span>
            </div>
            <div className='h-1.5 w-full rounded-full bg-muted overflow-hidden'>
              <div
                className={`h-full rounded-full transition-all duration-500 ${fillColor}`}
                style={{ width: `${Math.min(ev.fillPercent, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const HotEventsStrip = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetHotEventsQuery();
  const stripRef = useRef<HTMLDivElement>(null);

  const events = data?.data ?? [];

  if (isLoading) {
    return (
      <div className='flex gap-4 overflow-hidden'>
        {[...Array(3)].map((_, i) => (
          <div key={i} className='flex-shrink-0 w-64 h-48 rounded-xl animate-pulse bg-muted' />
        ))}
      </div>
    );
  }

  if (events.length === 0) return null;

  return (
    <section className='space-y-3'>
      <div className='flex items-center gap-2'>
        <Flame className='h-5 w-5 text-orange-500 animate-pulse' />
        <h2 className='text-lg font-bold'>{t("hotStrip.title")}</h2>
        <span className='text-xs text-muted-foreground'>{t("hotStrip.subtitle")}</span>
      </div>

      <div
        ref={stripRef}
        className='flex gap-4 overflow-x-auto pb-2 scrollbar-hide'
        style={{ scrollbarWidth: "none" }}
      >
        {events.map((ev) => (
          <HotCard key={ev.id} ev={ev} t={t} />
        ))}
      </div>
    </section>
  );
};
