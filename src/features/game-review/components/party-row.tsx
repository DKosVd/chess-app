import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export function PartyRow({
  loaded,
  meta,
  onOpen,
}: {
  
  loaded: boolean;
  
  meta: string | null;
  onOpen: () => void;
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg bg-surface p-3 shadow-[var(--shadow-1)]">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-sm font-semibold text-ink">{STR.gameReview.partyTitle}</p>
        <p className="min-w-0 text-xs break-words text-ink-2">
          {loaded ? (meta ?? STR.gameReview.partyPlain) : STR.gameReview.partyEmpty}
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={onOpen}>
        {loaded ? STR.gameReview.partyOther : STR.gameReview.partyPaste}
      </Button>
    </section>
  );
}
