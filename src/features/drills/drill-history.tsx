import { memo } from 'react';
import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import { fenToBoardSvg } from '@/lib/fen-svg';
import { formatTime } from '@/lib/format-time';
import { cn } from '@/lib/cn';
import { svgDataUrl } from '@/lib/svg';
import { STR } from '@/ui/strings';
import { DrillSolution } from './drill-solution';
import type { DrillStormEntry } from './use-drill-storm';




function HistoryPreview({ fen }: { fen: string | null | undefined }) {
  const src = fen ? svgDataUrl(fenToBoardSvg(fen, 56)) : null;
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={56}
      height={56}
      loading="lazy"
      className="hidden h-14 w-14 shrink-0 rounded-sm ring-1 ring-border sm:block"
    />
  );
}


function verdictTone(score: number): 'success' | 'warning' | 'danger' {
  if (score === 1) return 'success';
  return score > 0 ? 'warning' : 'danger';
}

const VERDICT_CLASS: Record<'success' | 'warning' | 'danger', string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
};


const HistoryRow = memo(function HistoryRow({ entry }: { entry: DrillStormEntry }) {
  const score = entry.answer.score ?? (entry.answer.correct ? 1 : 0);
  const tone = verdictTone(score);
  const verdict =
    score === 1 ? STR.drills.correct : score > 0 ? STR.drills.partial : STR.drills.wrong;

  return (
    <li className="flex items-start gap-3 rounded-md border border-border bg-surface-2/60 p-3">
      <HistoryPreview fen={entry.item.fen} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular text-xs text-ink-faint">
            {STR.drills.historyCard} {entry.number}
          </span>
          <span
            className={cn('rounded-md border px-2 py-0.5 text-xs font-medium', VERDICT_CLASS[tone])}
          >
            {verdict}
          </span>
          <span className="tabular text-xs text-ink-faint">{formatTime(entry.seconds)}</span>
          
          {entry.item.fen ? (
            <AnalyzeButton
              fen={entry.item.fen}
              label={`${STR.analysisBoard.openInAnalysis} · №${entry.number}`}
              className="ml-auto"
            />
          ) : null}
        </div>
        <DrillSolution item={entry.item} answer={entry.answer} />
      </div>
    </li>
  );
});


export function DrillHistory({ entries }: { entries: DrillStormEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-lg font-semibold tracking-tight text-ink">{STR.drills.historyTitle}</h3>
      <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto pr-1">
        {entries.map((entry) => (
          <HistoryRow key={`${entry.number}-${entry.item.id}`} entry={entry} />
        ))}
      </ul>
    </section>
  );
}
