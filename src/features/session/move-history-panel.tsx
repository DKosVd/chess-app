import type { MoveRecord } from '@/features/session/position-solver';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


interface MoveRow {
  n: number;
  white?: MoveRecord;
  black?: MoveRecord;
}

function groupMoves(moves: MoveRecord[]): MoveRow[] {
  const rows: MoveRow[] = [];
  let white = 0;
  let black = 0;
  for (const m of moves) {
    if (m.color === 'w') {
      white += 1;
      rows.push({ n: white, white: m });
    } else {
      black += 1;
      const last = rows[rows.length - 1];
      if (last && last.n === black) last.black = m;
      else rows.push({ n: black, black: m });
    }
  }
  return rows;
}


export function MoveHistoryPanel({ moves }: { moves: MoveRecord[] }) {
  const rows = groupMoves(moves);
  const last = moves[moves.length - 1];
  const markLast = (move?: MoveRecord) =>
    cn('rounded px-1', move && move === last && 'bg-accent-soft font-semibold text-ink');

  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border bg-surface-2 px-3 py-2.5">
      <p className="text-[13px] font-medium text-ink-3">{STR.session.historyTitle}</p>
      {rows.length === 0 ? (
        <p className="text-xs text-ink-2">{STR.session.historyEmpty}</p>
      ) : (
        <ol className="flex max-h-[18rem] flex-col gap-0.5 overflow-y-auto pr-1 font-mono text-[13px] text-ink">
          {rows.map((row) => (
            <li key={row.n} className="grid grid-cols-[1.6rem_1fr_1fr] items-center gap-x-2">
              <span className="text-ink-3">{row.n}.</span>
              <span className={markLast(row.white)}>{row.white?.san ?? ''}</span>
              <span className={cn('text-ink-2', markLast(row.black))}>{row.black?.san ?? ''}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
