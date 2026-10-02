import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  CLASSIFICATION_COLOR_CLASS,
  classificationLabel,
  classificationSymbol,
} from './classification-label';
import { MOVE_LABEL_ORDER } from './classification';
import type { LabelCounts } from './label-counts';


export function ClassificationSummary({
  counts,
  partial = false,
}: {
  counts: LabelCounts | null;
  
  partial?: boolean;
}) {
  if (!counts) return null;

  const rows = MOVE_LABEL_ORDER.filter((label) => counts[label].white + counts[label].black > 0);
  if (rows.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-ink">{STR.gameReview.countsTitle}</h2>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-xs text-ink-3">
            <th scope="col" className="pb-1 text-left font-normal">
              {STR.gameReview.countsKind}
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              {STR.gameReview.accuracyWhite}
            </th>
            <th scope="col" className="pb-1 pl-3 text-right font-normal">
              {STR.gameReview.accuracyBlack}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((label) => {
            const symbol = classificationSymbol(label);
            return (
              <tr key={label} className="border-t border-border">
                <th
                  scope="row"
                  className={cn('py-1 text-left font-normal', CLASSIFICATION_COLOR_CLASS[label])}
                >
                  {symbol ? (
                    <span aria-hidden className="figure mr-1.5">
                      {symbol}
                    </span>
                  ) : null}
                  {classificationLabel(label)}
                </th>
                <td className="figure py-1 pl-3 text-right text-ink">{counts[label].white}</td>
                <td className="figure py-1 pl-3 text-right text-ink">{counts[label].black}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {partial ? <p className="text-xs text-ink-3">{STR.gameReview.countsPartial}</p> : null}
    </section>
  );
}
