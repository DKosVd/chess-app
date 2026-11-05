import type { EventLevelState, EventLevelType, EventStatus, EventSummary } from '@/api/events';
import { longDate } from '@/lib/format-date';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function eventsHref(): string {
  return ROUTES.events;
}


export const EVENTS_VISIBLE = false;


export function eventHref(eventId: string): string {
  return `/events/${eventId}`;
}


export function eventLevelHref(eventId: string, levelId: string): string {
  return `/events/${eventId}/levels/${levelId}`;
}


export function eventDateRange(startsAt: string, endsAt: string): string {
  const start = longDate(startsAt.slice(0, 10), STR.date.months);
  const end = longDate(endsAt.slice(0, 10), STR.date.months);
  return `${start} — ${STR.events.until} ${end}`;
}


export function eventStartDate(startsAt: string): string {
  return longDate(startsAt.slice(0, 10), STR.date.months);
}


export function eventStatusLabel(status: EventStatus): string {
  switch (status) {
    case 'UPCOMING':
      return STR.events.upcomingTitle;
    case 'ACTIVE':
      return STR.events.activeTitle;
    case 'FINISHED':
      return STR.events.historyTitle;
    case 'CANCELLED':
      return STR.events.historyTitle;
  }
}


export function eventLevelStateLabel(state: EventLevelState): string {
  switch (state) {
    case 'COMPLETED':
      return STR.events.levelCompleted;
    case 'AVAILABLE':
      return STR.events.levelAvailable;
    case 'LIMIT_REACHED':
      return STR.events.levelLimit;
    case 'LOCKED':
      return STR.events.levelLocked;
  }
}


export function eventLevelTypeLabel(type: EventLevelType): string {
  return type === 'BOT' ? STR.events.levelBot : STR.events.levelTask;
}


export function eventCtaLabel(event: EventSummary): string {
  if (event.locked) return STR.events.view;
  if (event.status === 'UPCOMING') return STR.events.view;
  if (event.status === 'FINISHED' || event.status === 'CANCELLED') return STR.events.view;
  if (event.daily?.remaining === 0) return STR.events.continueTomorrow;
  if ((event.levelsCompleted ?? 0) === 0) return STR.events.start;
  return STR.events.continue;
}


export function eventPercent(value: number | null | undefined): number {
  if (!Number.isFinite(value ?? NaN)) return 0;
  return Math.min(100, Math.max(0, Math.round(value as number)));
}


export function dailyLabel(completed: number, limit: number): string {
  return `${STR.events.today} ${completed} ${STR.events.of} ${limit}`;
}
