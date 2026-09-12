import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { AnalysisMove } from './use-analysis-game';




interface MoveRow {
  number: number;
  white: AnalysisMove;
  black: AnalysisMove | null;
}


function toRows(moves: AnalysisMove[]): MoveRow[] {
  const rows: MoveRow[] = [];
  for (let index = 0; index < moves.length; index += 2) {
    rows.push({
      number: Math.floor(index / 2) + 1,
      white: moves[index],
      black: moves[index + 1] ?? null,
    });
  }
  return rows;
}


function MoveButton({
  move,
  isCurrent,
  onJump,
}: {
  move: AnalysisMove;
  isCurrent: boolean;
  onJump: (ply: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onJump(move.index + 1)}
      aria-current={isCurrent ? 'step' : undefined}
      className={cn(
        'flex-1 rounded px-2 py-1 text-left font-mono text-xs transition-colors',
        isCurrent ? 'bg-primary/15 text-ink' : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
      )}
    >
      {move.san}
    </button>
  );
}

export function MoveList({
  moves,
  viewPly,
  onJump,
}: {
  moves: AnalysisMove[];
  
  viewPly: number;
  onJump: (ply: number) => void;
}) {
  const rows = toRows(moves);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
        {STR.analysisBoard.movesTitle}
      </p>

      {rows.length === 0 ? (
        <p className="text-xs text-ink-faint">{STR.analysisBoard.movesEmpty}</p>
      ) : (
        <ol className="flex max-h-[420px] flex-col gap-0.5 overflow-y-auto rounded-md border border-border bg-surface-2/40 p-1.5">
          {rows.map((row) => (
            <li key={row.number} className="flex items-center gap-1">
              <span className="w-7 shrink-0 text-right font-mono text-xs text-ink-faint tabular">
                {row.number}.
              </span>
              <MoveButton
                move={row.white}
                isCurrent={viewPly === row.white.index + 1}
                onJump={onJump}
              />
              {row.black ? (
                <MoveButton
                  move={row.black}
                  isCurrent={viewPly === row.black.index + 1}
                  onJump={onJump}
                />
              ) : (
                <span className="flex-1" />
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
