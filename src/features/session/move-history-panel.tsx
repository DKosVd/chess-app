import type { MoveRecord } from '@/features/session/position-solver';
import { STR } from '@/ui/strings';


interface MoveRow {
  n: number;
  white?: string;
  black?: string;
}

function groupMoves(moves: MoveRecord[]): MoveRow[] {
  const rows: MoveRow[] = [];
  let white = 0;
  let black = 0;
  for (const m of moves) {
    if (m.color === 'w') {
      white += 1;
      rows.push({ n: white, white: m.san });
    } else {
      black += 1;
      const last = rows[rows.length - 1];
      if (last && last.n === black) last.black = m.san;
      else rows.push({ n: black, black: m.san });
    }
  }
  return rows;
}


export function MoveHistoryPanel({ moves }: { moves: MoveRecord[] }) {
  const rows = groupMoves(moves);
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border-strong bg-surface-2/40 px-3 py-2.5">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.session.historyTitle}
      </p>
      {rows.length === 0 ? (
        <p className="text-xs text-ink-muted">{STR.session.historyEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-0.5 font-mono text-xs text-ink">
          {rows.map((row) => (
            <li key={row.n} className="grid grid-cols-[1.4rem_1fr_1fr] items-center gap-x-2">
              <span className="text-ink-faint">{row.n}.</span>
              <span>{row.white ?? ''}</span>
              <span className="text-ink-muted">{row.black ?? ''}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
