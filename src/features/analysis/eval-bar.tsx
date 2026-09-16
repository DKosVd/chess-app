import type { CSSProperties } from 'react';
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


function fillStyle(percent: number): CSSProperties & Record<'--eval-percent', string> {
  return { '--eval-percent': `${percent}%` };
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
      style={fillStyle(percent)}
      className={cn(
        'eval-bar eval-bar-v w-2.5 shrink-0 rounded-full border border-border-strong bg-background',
        className,
      )}
    />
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
      style={fillStyle(percent)}
      className={cn(
        'eval-bar eval-bar-h h-2 w-full rounded-full border border-border-strong bg-background',
        className,
      )}
    />
  );
}
