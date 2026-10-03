import { buttonVariants } from '@/components/ui/button';
import { fenHref } from '@/features/analysis/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function AnalyzeAction({
  fen,
  allowed,
  describedBy,
  className,
}: {
  fen: string;
  
  allowed: boolean;
  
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
      href={fenHref(fen)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants({ size: 'sm' }), 'self-start', className)}
    >
      {STR.editor.analyze}
    </a>
  );
}
