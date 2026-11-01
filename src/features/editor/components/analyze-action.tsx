import { buttonVariants } from '@/components/ui/button';
import { analysisTargetHref } from '@/features/analysis/constants';
import { cn } from '@/lib/cn';
import { newTabTarget } from '@/lib/display-mode';
import { STR } from '@/ui/strings';


export function AnalyzeAction({
  fen,
  allowed,
  orientation,
  describedBy,
  className,
}: {
  fen: string;
  
  allowed: boolean;
  
  orientation: 'white' | 'black';
  
  describedBy?: string;
  className?: string;
}) {
  if (!allowed) {
    return (
      <button
        type="button"
        disabled
        aria-describedby={describedBy}
        className={cn(buttonVariants({ size: 'sm' }), 'self-start', className)}
      >
        {STR.editor.analyze}
      </button>
    );
  }

  return (
    <a
      href={analysisTargetHref({ fen, orientation })}
      
      target={newTabTarget()}
      rel={newTabTarget() ? 'noopener noreferrer' : undefined}
      className={cn(buttonVariants({ size: 'sm' }), 'self-start', className)}
    >
      {STR.editor.analyze}
    </a>
  );
}
