import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { EventCard } from '@/features/events/components/event-card';
import { useEvents } from '@/features/events/hooks/use-events';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function EventsHeader() {
  return <PageHeader title={STR.events.title} description={STR.events.description} />;
}


function EventSection({
  title,
  children,
  compact = false,
}: {
  title: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <section aria-labelledby={`events-${title}`} className="flex flex-col gap-3">
      <h2 id={`events-${title}`} className="text-[17px] leading-tight font-semibold text-ink">
        {title}
      </h2>
      <div className={cn('grid gap-4', compact ? 'sm:grid-cols-2' : 'lg:grid-cols-2')}>
        {children}
      </div>
    </section>
  );
}


function EventsBody() {
  const query = useEvents();

  if (query.isLoading) return <AreaLoader />;

  if (query.isError || !query.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.events.error}
        </p>
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  const { active, upcoming, history } = query.data;

  return (
    <div className="flex flex-col gap-8">
      <EventSection title={STR.events.activeTitle}>
        {active.length > 0 ? (
          active.map((event) => <EventCard key={event.id} event={event} />)
        ) : (
          <p className="text-sm text-ink-2">{STR.events.emptyActive}</p>
        )}
      </EventSection>

      <EventSection title={STR.events.upcomingTitle} compact>
        {upcoming.length > 0 ? (
          upcoming.map((event) => <EventCard key={event.id} event={event} compact />)
        ) : (
          <p className="text-sm text-ink-2">{STR.events.emptyUpcoming}</p>
        )}
      </EventSection>

      <EventSection title={STR.events.historyTitle} compact>
        {history.length > 0 ? (
          history.map((event) => <EventCard key={event.id} event={event} compact />)
        ) : (
          <p className="text-sm text-ink-2">{STR.events.emptyHistory}</p>
        )}
      </EventSection>
    </div>
  );
}


export function EventsPage() {
  return (
    <div className="flex flex-col gap-6">
      <EventsHeader />
      <EventsBody />
    </div>
  );
}
