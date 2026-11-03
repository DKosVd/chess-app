import { MagnifyingGlass } from '@phosphor-icons/react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { newTabTarget } from '@/lib/display-mode';
import { STR } from '@/ui/strings';
import { analysisTargetHref, type AnalysisTarget } from '@/features/analysis/constants';


export function AnalyzeButton({
  fen,
  pgn,
  orientation,
  
  text,
  
  label,
  
  variant = 'outline',
  className,
}: AnalysisTarget & {
  text?: string;
  label?: string;
  variant?: 'ghost' | 'outline';
  className?: string;
}) {
  
  
  const newTab = newTabTarget();

  return (
    <a
      
      
      href={analysisTargetHref({ fen, pgn, orientation })}
      
      
      
      target={newTab}
      rel={newTab ? 'noopener noreferrer' : undefined}
      
      
      aria-label={label}
      className={cn(
        buttonVariants({ variant, size: 'sm' }),
        'self-start gap-1.5 text-xs',
        className,
      )}
    >
      <MagnifyingGlass aria-hidden="true" className="size-3.5" />
      {text ?? STR.analysisBoard.openInAnalysis}
    </a>
  );
}
