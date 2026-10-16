import { buttonVariants } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { analysisTargetHref, type AnalysisTarget } from '@/features/analysis/constants';


export function AnalyzeButton({
  fen,
  pgn,
  orientation,
  
  text,
  
  label,
  
  variant = 'ghost',
  className,
}: AnalysisTarget & {
  text?: string;
  label?: string;
  variant?: 'ghost' | 'outline';
  className?: string;
}) {
  return (
    <Tooltip label={STR.analysisBoard.openHint}>
      <a
        
        
        href={analysisTargetHref({ fen, pgn, orientation })}
        
        
        target="_blank"
        rel="noopener noreferrer"
        
        
        aria-label={label}
        className={cn(buttonVariants({ variant, size: 'sm' }), 'self-start text-xs', className)}
      >
        {text ?? STR.analysisBoard.openInAnalysis}
      </a>
    </Tooltip>
  );
}
