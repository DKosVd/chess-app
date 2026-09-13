import { useCallback } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { useAnalysisHandoffStore } from './analysis-handoff';


export function AnalyzeButton({
  fen,
  pgn,
  
  label,
  className,
}: {
  fen: string;
  
  pgn?: string;
  label?: string;
  className?: string;
}) {
  const [, navigate] = useLocation();
  const handOff = useAnalysisHandoffStore((state) => state.handOff);

  const open = useCallback(() => {
    handOff(pgn ? { fen, pgn } : { fen });
    navigate(ROUTES.analysis);
  }, [fen, pgn, handOff, navigate]);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={open}
      title={STR.analysisBoard.openHint}
      aria-label={label ?? STR.analysisBoard.openHint}
      className={cn('self-start text-xs', className)}
    >
      {STR.analysisBoard.openInAnalysis}
    </Button>
  );
}
