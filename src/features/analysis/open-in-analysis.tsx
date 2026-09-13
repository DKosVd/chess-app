import { buttonVariants } from '@/components/ui/button';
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
    <a
      href={pgn ? pgnHref(pgn) : fenHref(fen)}
      
      
      target="_blank"
      rel="noopener"
      title={STR.analysisBoard.openHint}
      
      
      aria-label={label}
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'sm' }),
        'self-start text-xs',
        className,
      )}
    >
      {STR.analysisBoard.openInAnalysis}
    </a>
  );
}
