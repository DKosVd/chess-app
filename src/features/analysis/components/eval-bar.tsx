import type { CSSProperties } from 'react';
import type { BoardOrientation } from '@/features/board/utils/chess-utils';
import type { EngineScore } from '@/features/engine/utils/engine-client';
import { evalBarLabel } from '@/features/engine/utils/score-label';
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
  return { share: percent / 100, label: evalBarLabel(score, turn) };
}


export function EvalBarVertical({
  score,
  turn,
  orientation,
  className,
}: {
  score: EngineScore | null;
  turn: 'w' | 'b';
  
  orientation: BoardOrientation;
  className?: string;
}) {
  const { share, label } = barParts(score, turn);
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'eval-bar eval-bar-v w-2.5 shrink-0 rounded-full border border-border-strong',
        
        orientation === 'black' && 'eval-bar-v-flipped',
        className,
      )}
      style={{ '--eval-percent': share } as CSSProperties}
    >
      <div className="eval-bar-fill" />
    </div>
  );
}
