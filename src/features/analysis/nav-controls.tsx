import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STR } from '@/ui/strings';


export function MoveNav({
  ply,
  canPrev,
  canNext,
  canVariation,
  onStart,
  onPrev,
  onNext,
  onEnd,
  onVariation,
}: {
  
  ply: number;
  canPrev: boolean;
  canNext: boolean;
  
  canVariation: boolean;
  onStart: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnd: () => void;
  onVariation: (direction: 1 | -1) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.toStart}
        title={STR.analysisBoard.toStartHint}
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
        title={STR.analysisBoard.prevMoveHint}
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
        title={STR.analysisBoard.nextMoveHint}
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
        title={STR.analysisBoard.toEndHint}
        disabled={!canNext}
        onClick={onEnd}
      >
        <ChevronsRight aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.variationPrev}
        title={STR.analysisBoard.variationPrevHint}
        disabled={!canVariation}
        onClick={() => onVariation(-1)}
      >
        <ChevronUp aria-hidden />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        aria-label={STR.analysisBoard.variationNext}
        title={STR.analysisBoard.variationNextHint}
        disabled={!canVariation}
        onClick={() => onVariation(1)}
      >
        <ChevronDown aria-hidden />
      </Button>
      <span className="ml-auto font-mono text-xs text-ink-faint tabular" aria-hidden>
        {ply}
      </span>
    </div>
  );
}
