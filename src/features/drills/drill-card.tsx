import type { ReactNode } from 'react';
import type { DrillGame, DrillItem } from '@/api/drills';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { sanToUci, turnOf } from '@/features/board/chess-utils';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { cn } from '@/lib/cn';
import { formatPawns } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import type { DrillAnswer } from './use-drill-solver';
import { useDrillSolver } from './use-drill-solver';


export function gameLine(game: DrillGame): string | null {
  const players = [game.white, game.black].filter(Boolean).join(' — ');
  const year = game.playedOn?.slice(0, 4);
  if (players && year) return `${players}, ${year}`;
  if (players) return players;
  return year ?? null;
}


function DrillSolution({ item, playedUci }: { item: DrillItem; playedUci: string | null }) {
  if (item.kind === 'STORM') {
    if (!item.topMove) return null;
    return (
      <p className="text-sm text-ink-muted">
        {STR.drills.expected}: <span className="font-mono text-ink">{item.topMove}</span>
      </p>
    );
  }

  if (item.kind === 'QUIET' && item.topMoves?.length) {
    const fen = item.fen ?? '';
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
          {STR.drills.candidates}
        </p>
        <ul className="flex flex-col gap-1">
          {item.topMoves.map((move) => {
            const uci = move.uci ?? sanToUci(fen, move.san);
            const isPlayed = playedUci !== null && uci === playedUci;
            return (
              <li
                key={move.uci ?? move.san}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface-2/60 px-2 py-1 text-sm"
              >
                <span className="font-mono text-ink">
                  {move.san}
                  {isPlayed ? (
                    <span className="ml-2 font-sans text-xs text-primary">
                      · {STR.drills.playedMark}
                    </span>
                  ) : null}
                </span>
                <span className="tabular text-xs text-ink-muted">
                  {formatPawns(move.evaluation)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return null;
}


export function DrillCard({
  item,
  onAnswer,
  actions,
}: {
  item: DrillItem;
  onAnswer: (answer: DrillAnswer) => void;
  actions?: ReactNode;
}) {
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const solver = useDrillSolver(item, onAnswer);

  
  const sideToMove = item.colorToMove ?? turnOf(solver.fen);
  const orientation: 'white' | 'black' = sideToMove === 'b' ? 'black' : 'white';
  const meta = item.game ? gameLine(item.game) : null;
  const answer = solver.answer;

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <InteractiveBoard
        fen={solver.fen}
        orientation={orientation}
        squareStyles={solver.squareStyles}
        lightSquare={theme.light}
        darkSquare={theme.dark}
        showNotation={prefs.showNotation}
        onPieceDrop={solver.makeDrop}
        onSquareClick={solver.selectSquare}
      />

      <div className="flex w-full flex-col gap-3 lg:w-72">
        <p className="tabular text-xs text-ink-faint">
          {STR.drills.rating}: {item.rating}
        </p>
        {meta ? <p className="text-xs text-ink-muted">{meta}</p> : null}

        {answer ? (
          <>
            <p
              role="alert"
              className={cn(
                'rounded-md border px-3 py-2 text-sm font-medium',
                answer.correct
                  ? 'border-success/30 bg-success/10 text-success'
                  : 'border-danger/30 bg-danger/10 text-danger',
              )}
            >
              {answer.correct ? STR.drills.correct : STR.drills.wrong}
            </p>
            <DrillSolution item={item} playedUci={solver.playedUci} />
          </>
        ) : (
          <p className="text-sm text-ink-muted">{STR.drills.answerHint}</p>
        )}

        {actions}
      </div>
    </div>
  );
}
