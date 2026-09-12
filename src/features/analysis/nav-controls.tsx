import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export function MoveNav({
  viewPly,
  linePly,
  onStart,
  onPrev,
  onNext,
  onEnd,
}: {
  viewPly: number;
  linePly: number;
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
        disabled={viewPly === 0}
        onClick={onStart}
      >
        <ChevronsLeft aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.prevMove}
        disabled={viewPly === 0}
        onClick={onPrev}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.nextMove}
        disabled={viewPly >= linePly}
        onClick={onNext}
      >
        <ChevronRight aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.toEnd}
        disabled={viewPly >= linePly}
        onClick={onEnd}
      >
        <ChevronsRight aria-hidden />
      </Button>
      <span className="ml-auto font-mono text-xs text-ink-faint tabular" aria-hidden>
        {viewPly} / {linePly}
      </span>
    </div>
  );
}
