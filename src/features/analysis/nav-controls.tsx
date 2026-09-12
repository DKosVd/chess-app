import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export function MoveNav({
  ply,
  canPrev,
  canNext,
  onStart,
  onPrev,
  onNext,
  onEnd,
}: {
  
  ply: number;
  canPrev: boolean;
  canNext: boolean;
  onStart: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnd: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.toStart}
        disabled={!canPrev}
        onClick={onStart}
      >
        <ChevronsLeft aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.prevMove}
        disabled={!canPrev}
        onClick={onPrev}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.nextMove}
        disabled={!canNext}
        onClick={onNext}
      >
        <ChevronRight aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.toEnd}
        disabled={!canNext}
        onClick={onEnd}
      >
        <ChevronsRight aria-hidden />
      </Button>
      <span className="ml-auto font-mono text-xs text-ink-faint tabular" aria-hidden>
        {ply}
      </span>
    </div>
  );
}
