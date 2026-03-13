import { mapEventResponseToEvent } from "@modules/events/lib/mapEventResponse";
import { useGetEventsQuery } from "@modules/events/api/hooks/useGetEventsQuery";
import { useGetProfileQuery } from "@modules/user/api/hooks/useGetProfileQuery";
import { EventCard } from "@modules/events/ui/EventCard";
import { updateEventStatuses } from "@modules/events/lib/events-data";
import { Ticket } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";

export const TicketsPage = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [limit] = useState(12);

  const { data: profileData } = useGetProfileQuery({
    options: { retry: false }
  });
  const currentUserId = profileData?.data?.uid;

  const { data: eventsData, isLoading } = useGetEventsQuery({
    params: {
      tab: "my",
      page,
      limit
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

  if (isLoading) {
    return (
      <div className='container mx-auto px-3 sm:px-4 py-6 sm:py-8'>
        <div className='mb-6'>
          <h1 className='text-3xl font-bold mb-2'>{t("tickets.title")}</h1>
          <p className='text-muted-foreground'>{t("profile.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-3 sm:px-4 py-6 sm:py-8'>
      <div className='mb-6 flex items-center gap-3'>
        <Ticket className='h-8 w-8 text-primary' />
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold'>{t("tickets.title")}</h1>
          <p className='text-muted-foreground'>{t("tickets.description")}</p>
        </div>
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-16'>
            <Ticket className='h-16 w-16 text-muted-foreground mb-4' />
            <h2 className='text-xl font-semibold mb-2'>{t("tickets.empty")}</h2>
            <p className='text-muted-foreground text-center mb-6 max-w-md'>
              {t("tickets.emptyDesc")}
            </p>
            <Button asChild>
              <Link to='/'>{t("tickets.toEvents")}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className='mb-4 text-sm text-muted-foreground'>
            {t("tickets.foundCount", { count: eventsPagination?.total || events.length })}
          </div>
          <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {eventsPagination && eventsPagination.totalPages > 1 && (
            <div className='mt-8 flex items-center justify-center gap-2'>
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
        </>
      )}
    </div>
  );
};

