import { cn } from '@/lib/cn';
import { Figure } from '@/components/ui/figure';
import { STR } from '@/ui/strings';
import { MOVE_LABEL_ORDER } from '@/features/game-review/utils/classification';
import { classificationLabel } from '@/features/game-review/utils/classification-label';
import type { ReviewAccuracy } from '@/features/game-review/utils/classify-game';
import type { AnalysisDepth } from '@/features/game-review/utils/depth';
import { fill } from '@/lib/fill';
import { LabelBadge } from './label-badge';
import type { LabelCounts } from '@/features/game-review/utils/label-counts';




const TITLE_ID = 'game-review-summary-title';

export function GameSummary({
  accuracy,
  depth,
  partial,
  counts,
  restored = false,
  depthKnown = true,
}: {
  accuracy: ReviewAccuracy | null;
  
  depth: AnalysisDepth;
  
  partial: boolean;
  counts: LabelCounts | null;
  
  restored?: boolean;
  
  depthKnown?: boolean;
}) {
  if (!accuracy || !counts) return null;

  const percent = (value: number | null): string => (value === null ? '—' : `${value}%`);
  const note = restored
    ? depthKnown
      ? fill(STR.gameReview.accuracySavedDepth, { depth: String(depth) })
      : STR.gameReview.accuracySaved
    : fill(partial ? STR.gameReview.accuracyPartial : STR.gameReview.accuracyDepth, {
        depth: String(depth),
      });

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col overflow-hidden rounded-lg bg-surface shadow-[var(--shadow-1)]"
    >
      
      <div className="flex items-center justify-between gap-3 bg-surface-2 px-4 py-2.5">
        <Figure size="lg" value={percent(accuracy.white)} label={STR.gameReview.accuracyWhite} />
        <span id={TITLE_ID} className="text-[13px] text-ink-3">
          {STR.gameReview.accuracyTitle}
        </span>
        <Figure size="lg" value={percent(accuracy.black)} label={STR.gameReview.accuracyBlack} />
      </div>

      
      <div className="px-4">
        <table className="w-full text-[15px] leading-snug">
          <thead className="sr-only">
            <tr>
              <th scope="col">{STR.gameReview.accuracyWhite}</th>
              <th scope="col">{STR.gameReview.summaryKind}</th>
              <th scope="col">{STR.gameReview.accuracyBlack}</th>
            </tr>
          </thead>
          <tbody>
            {MOVE_LABEL_ORDER.map((label) => {
              const empty = counts[label].white + counts[label].black === 0;
              return (
                <tr key={label} className="first:[&>td]:pt-2">
                  <td className="w-9 pr-2 pb-1 text-right align-middle">
                    <span className={cn('figure', empty ? 'text-ink-3' : 'text-ink')}>
                      {counts[label].white}
                    </span>
                  </td>
                  <td className="pb-1 align-middle">
                    
                    <span className="mx-auto flex w-40 items-center gap-2.5">
                      <LabelBadge label={label} />
                      <span className={empty ? 'text-ink-3' : 'text-ink'}>
                        {classificationLabel(label)}
                      </span>
                    </span>
                  </td>
                  <td className="w-9 pl-2 pb-1 text-right align-middle">
                    <span className={cn('figure', empty ? 'text-ink-3' : 'text-ink')}>
                      {counts[label].black}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      
      <p className="px-4 pt-1.5 pb-2.5 text-xs text-ink-3">{note}</p>
    </section>
  );
}
