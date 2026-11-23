import { Check, Clock, Lock, Play, Robot } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { EventLevelState, EventLevelSummary } from '@/api/events';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  eventLevelHref,
  eventLevelStateLabel,
  eventLevelTypeLabel,
} from '@/features/events/constants';


function stateClass(state: EventLevelState): string {
  switch (state) {
    case 'COMPLETED':
      return 'border-good-edge bg-good-soft text-good-text';
    case 'AVAILABLE':
      return 'border-accent-edge bg-accent text-accent-ink';
    case 'LIMIT_REACHED':
      return 'border-hint-edge bg-hint-soft text-hint-text';
    case 'LOCKED':
      return 'border-border bg-surface-3 text-ink-3';
  }
}

function StateIcon({ state }: { state: EventLevelState }) {
  if (state === 'COMPLETED') return <Check aria-hidden="true" className="size-4" />;
  if (state === 'AVAILABLE') return <Play aria-hidden="true" className="size-4" weight="fill" />;
  if (state === 'LIMIT_REACHED') return <Clock aria-hidden="true" className="size-4" />;
  return <Lock aria-hidden="true" className="size-4" />;
}


function LevelNodeContent({ level }: { level: EventLevelSummary }) {
  return (
    <>
      <span className="flex flex-col items-center leading-none">
        <StateIcon state={level.state} />
        <span className="figure mt-0.5 text-[13px]">{level.index}</span>
      </span>
      {level.type === 'BOT' ? (
        <Robot
          aria-hidden="true"
          data-bot="true"
          className="absolute -top-1 -right-1 size-3.5 rounded-full bg-surface p-0.5 text-accent-text"
        />
      ) : null}
    </>
  );
}


export function EventMap({
  eventId,
  levels,
  active,
}: {
  eventId: string;
  levels: EventLevelSummary[];
  
  active: boolean;
}) {
  return (
    <ol
      aria-label={STR.events.mapAria}
      className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-6 lg:grid-cols-10"
    >
      {levels.map((level) => {
        const playable = active && (level.state === 'AVAILABLE' || level.state === 'COMPLETED');
        const label = `${STR.events.levelTitle} ${level.index}: ${level.title} — ${eventLevelStateLabel(
          level.state,
        )}, ${eventLevelTypeLabel(level.type)}`;
        const nodeClass = cn(
          'relative grid size-11 place-items-center rounded-full border text-[15px] font-semibold transition-colors',
          stateClass(level.state),
          playable && 'hover:ring-2 hover:ring-accent-edge hover:ring-offset-2',
        );

        return (
          <li key={level.id} className="flex min-w-0 flex-col items-center gap-1.5">
            {playable ? (
              <Link
                href={eventLevelHref(eventId, level.id)}
                aria-label={label}
                title={label}
                className={nodeClass}
              >
                <LevelNodeContent level={level} />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-label={label}
                title={label}
                className={cn(nodeClass, 'cursor-default')}
              >
                <LevelNodeContent level={level} />
              </button>
            )}
            <span className="line-clamp-2 min-h-7 text-center text-[13px] leading-tight text-ink-3">
              {level.title}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
