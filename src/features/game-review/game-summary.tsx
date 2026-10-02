import { cn } from '@/lib/cn';
import { Figure } from '@/components/ui/figure';
import { STR } from '@/ui/strings';
import { MOVE_LABEL_ORDER, type MoveLabel } from './classification';
import {
  CLASSIFICATION_BADGE_CLASS,
  classificationLabel,
  classificationSymbol,
} from './classification-label';
import type { ReviewAccuracy } from './classify-game';
import type { AnalysisDepth } from './depth';
import { fill } from './fill';
import type { LabelCounts } from './label-counts';




function LabelBadge({ label }: { label: MoveLabel }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-surface',
        CLASSIFICATION_BADGE_CLASS[label],
      )}
    >
      {classificationSymbol(label)}
    </span>
  );
}


const TITLE_ID = 'game-review-summary-title';

export function GameSummary({
  accuracy,
  depth,
  partial,
  counts,
}: {
  accuracy: ReviewAccuracy | null;
  
  depth: AnalysisDepth;
  
  partial: boolean;
  counts: LabelCounts | null;
}) {
  if (!accuracy || !counts) return null;

  const percent = (value: number | null): string => (value === null ? '—' : `${value}%`);
  const note = fill(partial ? STR.gameReview.accuracyPartial : STR.gameReview.accuracyDepth, {
    depth: String(depth),
  });

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
    >
      
      <div className="flex items-center justify-between gap-3 bg-surface-2 px-4 py-3">
        <Figure size="lg" value={percent(accuracy.white)} label={STR.gameReview.accuracyWhite} />
        <span id={TITLE_ID} className="text-[13px] text-ink-3">
          {STR.gameReview.accuracyTitle}
        </span>
        <Figure size="lg" value={percent(accuracy.black)} label={STR.gameReview.accuracyBlack} />
      </div>

      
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
              <tr key={label} className="first:[&>td]:pt-3">
                <td className="w-9 pr-2 pb-1.5 text-right align-middle">
                  <span className={cn('figure', empty ? 'text-ink-3' : 'text-ink')}>
                    {counts[label].white}
                  </span>
                </td>
                <td className="pb-1.5 align-middle">
                  <span className="flex items-center gap-2.5">
                    <LabelBadge label={label} />
                    <span className={empty ? 'text-ink-3' : 'text-ink'}>
                      {classificationLabel(label)}
                    </span>
                  </span>
                </td>
                <td className="w-9 pl-2 pb-1.5 text-right align-middle">
                  <span className={cn('figure', empty ? 'text-ink-3' : 'text-ink')}>
                    {counts[label].black}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      
      <p className="px-4 pt-2 pb-3 text-xs text-ink-3">{note}</p>
    </section>
  );
}
