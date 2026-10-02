import { STR } from '@/ui/strings';



export function MoveHint({ hint, score }: { hint: string; score?: string | null }) {
  if (!hint) return null;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xs font-semibold text-ink-3">{STR.gameReview.hintTitle}</h2>
        
        {score ? <span className="figure text-xs text-ink-2">{score}</span> : null}
      </div>
      <p className="text-[13px] text-ink-2">{hint}</p>
    </div>
  );
}
