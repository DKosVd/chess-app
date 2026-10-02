import { Figure } from '@/components/ui/figure';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { MOVE_LABEL_ORDER, type MoveLabel } from './classification';
import { CLASSIFICATION_COLOR_CLASS, classificationLabel } from './classification-label';
import type { ReviewAccuracy } from './classify-game';
import type { AnalysisDepth } from './depth';
import { fill } from './fill';
import type { LabelCounts } from './label-counts';




function SummaryCell({ count, label }: { count: number; label: MoveLabel }) {
  const empty = count === 0;
  return (
    <>
      <span
        className={cn(
          'figure mr-1.5 inline-block w-[2ch] text-right',
          empty ? 'text-ink-3' : 'text-ink',
        )}
      >
        {count}
      </span>{' '}
      <span className={empty ? 'text-ink-3' : CLASSIFICATION_COLOR_CLASS[label]}>
        {classificationLabel(label)}
      </span>
    </>
  );
}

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
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-ink">{STR.gameReview.summaryTitle}</h2>

      <div className="flex items-center gap-6">
        <Figure size="lg" value={percent(accuracy.white)} label={STR.gameReview.accuracyWhite} />
        <Figure size="lg" value={percent(accuracy.black)} label={STR.gameReview.accuracyBlack} />
      </div>
      
      <p className="text-xs text-ink-3">{note}</p>

      
      <table className="w-full text-[15px] leading-snug">
        <thead>
          <tr className="text-[13px] text-ink-3">
            <th scope="col" className="pb-2 text-left font-normal">
              {STR.gameReview.accuracyWhite}
            </th>
            <th scope="col" className="pb-2 pl-2.5 text-left font-normal">
              {STR.gameReview.accuracyBlack}
            </th>
          </tr>
        </thead>
        <tbody>
          {MOVE_LABEL_ORDER.map((label) => (
            <tr key={label}>
              <td className="py-1 align-top">
                <SummaryCell count={counts[label].white} label={label} />
              </td>
              <td className="py-1 pl-2.5 align-top">
                <SummaryCell count={counts[label].black} label={label} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
