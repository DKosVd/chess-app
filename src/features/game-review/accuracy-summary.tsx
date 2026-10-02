import { Figure } from '@/components/ui/figure';
import { STR } from '@/ui/strings';
import type { ReviewAccuracy } from './classify-game';
import type { AnalysisDepth } from './depth';
import { fill } from './fill';



export function AccuracySummary({
  accuracy,
  depth,
  partial,
}: {
  accuracy: ReviewAccuracy | null;
  
  depth: AnalysisDepth;
  
  partial: boolean;
}) {
  if (!accuracy || (accuracy.white === null && accuracy.black === null)) return null;

  const percent = (value: number | null): string => (value === null ? '—' : `${value}%`);
  const note = fill(partial ? STR.gameReview.accuracyPartial : STR.gameReview.accuracyDepth, {
    depth: String(depth),
  });

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-ink">{STR.gameReview.accuracyTitle}</h2>
      <div className="flex items-center gap-6">
        <Figure value={percent(accuracy.white)} label={STR.gameReview.accuracyWhite} />
        <Figure value={percent(accuracy.black)} label={STR.gameReview.accuracyBlack} />
      </div>
      <p className="text-xs text-ink-3">{note}</p>
    </section>
  );
}
