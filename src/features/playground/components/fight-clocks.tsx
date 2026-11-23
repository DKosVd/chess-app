import type { Side } from '@/features/board/utils/chess-utils';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { formatClock, timeControlLabel, type TimeControl } from '@/features/playground/utils/clock';
import type { FightLeft } from '@/features/playground/hooks/use-fight-clock';


export function FightClocks({
  control,
  left,
  runningSide,
  playerSide,
}: {
  control: TimeControl;
  left: FightLeft;
  
  runningSide: Side | null;
  
  playerSide: Side | null;
}) {
  const rows: { key: Side; title: string }[] = [
    { key: 'w', title: STR.playground.clockWhite },
    { key: 'b', title: STR.playground.clockBlack },
  ];

  return (
    <div className="flex flex-col gap-1" aria-label={STR.playground.clockAria} role="group">
      <p className="text-[14px] text-ink-2">
        {STR.playground.clockControl}: {timeControlLabel(control)}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {rows.map((row) => {
          const mine = playerSide === row.key;
          const active = runningSide === row.key;
          return (
            <div
              key={row.key}
              className={cn(
                'flex items-baseline justify-between gap-2 rounded-md border px-2.5 py-1.5',
                active ? 'border-border-strong bg-surface-2' : 'border-border',
              )}
            >
              <span className="text-[14px] text-ink-2">
                {row.title}
                
                {mine ? ` · ${STR.playground.clockYou}` : null}
              </span>
              <span
                className={cn(
                  'figure tabular-nums',
                  active ? 'text-ink' : 'text-ink-2',
                  
                  
                  left[row.key] < 10_000 && active ? 'text-miss-text' : null,
                )}
              >
                {formatClock(left[row.key])}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
