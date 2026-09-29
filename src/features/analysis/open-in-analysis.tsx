import { buttonVariants } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { fenHref, pgnHref, type AnalysisTarget } from './constants';


export function AnalyzeButton({
  fen,
  pgn,
  
  label,
  className,
}: AnalysisTarget & {
  label?: string;
  className?: string;
}) {
  return (
    <Tooltip label={STR.analysisBoard.openHint}>
      <a
        href={pgn ? pgnHref(pgn) : fenHref(fen)}
        
        
        target="_blank"
        rel="noopener noreferrer"
        
        
        aria-label={label}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'self-start text-xs',
          className,
        )}
      >
        {STR.analysisBoard.openInAnalysis}
      </a>
    </Tooltip>
  );
}
