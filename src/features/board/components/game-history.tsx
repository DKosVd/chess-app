import {
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  CaretDoubleLeft,
  CaretDoubleRight,
} from '@phosphor-icons/react';
import { memo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




export const NAV_BUTTON = 'h-11 w-11 shrink-0';


export const NAV_TRACK =
  'flex flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface-2 p-1.5';


export const NAV_TRACK_EMBEDDED = 'flex flex-wrap items-center gap-1.5';


function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={NAV_BUTTON}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

export interface GameHistoryNavProps {
  
  canPrev?: boolean;
  
  canNext?: boolean;
  
  onStart?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onEnd?: () => void;
  
  onVariation?: (direction: 1 | -1) => void;
  canVariation?: boolean;
  
  ply?: number;
  
  counter?: ReactNode;
  
  embedded?: boolean;
  className?: string;
}


export const GameHistoryNav = memo(function GameHistoryNav({
  canPrev = false,
  canNext = false,
  onStart,
  onPrev,
  onNext,
  onEnd,
  onVariation,
  canVariation = false,
  ply,
  counter,
  embedded = false,
  className,
}: GameHistoryNavProps) {
  return (
    
    <div className={cn(embedded ? NAV_TRACK_EMBEDDED : NAV_TRACK, className)}>
      {onStart ? (
        <NavButton label={STR.gameHistory.toStart} disabled={!canPrev} onClick={onStart}>
          <CaretDoubleLeft aria-hidden />
        </NavButton>
      ) : null}
      {onPrev ? (
        <NavButton label={STR.gameHistory.prevMove} disabled={!canPrev} onClick={onPrev}>
          <CaretLeft aria-hidden />
        </NavButton>
      ) : null}
      {onNext ? (
        <NavButton label={STR.gameHistory.nextMove} disabled={!canNext} onClick={onNext}>
          <CaretRight aria-hidden />
        </NavButton>
      ) : null}
      {onEnd ? (
        <NavButton label={STR.gameHistory.toEnd} disabled={!canNext} onClick={onEnd}>
          <CaretDoubleRight aria-hidden />
        </NavButton>
      ) : null}
      {onVariation ? (
        
        <div className="flex items-center gap-1.5">
          <NavButton
            label={STR.gameHistory.variationPrev}
            disabled={!canVariation}
            onClick={() => onVariation(-1)}
          >
            <CaretUp aria-hidden />
          </NavButton>
          <NavButton
            label={STR.gameHistory.variationNext}
            disabled={!canVariation}
            onClick={() => onVariation(1)}
          >
            <CaretDown aria-hidden />
          </NavButton>
        </div>
      ) : null}
      {counter !== undefined ? (
        <span className="ml-auto text-xs text-ink-3">{counter}</span>
      ) : ply === undefined ? null : (
        <span className="ml-auto font-mono text-xs text-ink-3 figure" aria-hidden>
          {ply}
        </span>
      )}
    </div>
  );
});
