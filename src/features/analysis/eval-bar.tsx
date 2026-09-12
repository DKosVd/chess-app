import type { EngineScore } from '@/features/engine/engine-client';
import { evalBarLabel } from '@/features/engine/score-label';
import { cn } from '@/lib/cn';
import { whitePovCp, whiteWinPercent } from '@/lib/eval-score';




function barParts(score: EngineScore | null, turn: 'w' | 'b') {
  const cp = whitePovCp(score, turn);
  const percent =
    score?.kind === 'mate'
      ? score.value > 0 === (turn === 'w')
        ? 100
        : 0
      : cp === null
        ? 50
        : whiteWinPercent(cp);
  return { percent, label: evalBarLabel(score, turn) };
}


export function EvalBarVertical({
  score,
  turn,
  className,
}: {
  score: EngineScore | null;
  turn: 'w' | 'b';
  className?: string;
}) {
  const { percent, label } = barParts(score, turn);
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative w-2.5 shrink-0 overflow-hidden rounded-full border border-border-strong bg-background',
        className,
      )}
    >
      <div
        className="absolute inset-x-0 bottom-0 bg-primary transition-[height] duration-300"
        style={{ height: `${percent}%` }}
      />
    </div>
  );
}


export function EvalBarHorizontal({
  score,
  turn,
  className,
}: {
  score: EngineScore | null;
  turn: 'w' | 'b';
  className?: string;
}) {
  const { percent, label } = barParts(score, turn);
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full border border-border-strong bg-background',
        className,
      )}
    >
      <div
        className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
