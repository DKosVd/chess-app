import { STR } from '@/ui/strings';



export function MoveHint({ hint }: { hint: string }) {
  if (!hint) return null;

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-xs font-semibold text-ink-3">{STR.gameReview.hintTitle}</h2>
      <p className="text-[13px] text-ink-2">{hint}</p>
    </div>
  );
}
