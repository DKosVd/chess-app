import { ArrowRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import type { AnalysisTarget } from '@/features/analysis/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function TaskNextRow({
  onNext,
  label,
  disabled = false,
  analysis = null,
  className,
}: {
  onNext: () => void;
  
  label: string;
  disabled?: boolean;
  
  analysis?: AnalysisTarget | null;
  className?: string;
}) {
  return (
    <div className={cn('flex w-full flex-wrap items-stretch gap-2', className)}>
      <Button
        type="button"
        variant="success"
        size="sm"
        className="min-w-0 flex-1"
        disabled={disabled}
        onClick={onNext}
      >
        <ArrowRight aria-hidden="true" />
        {label}
      </Button>
      {analysis ? (
        <AnalyzeButton
          {...analysis}
          text={STR.analysisBoard.openInAnalysisShort}
          className="min-w-0 flex-1 justify-center self-stretch text-sm"
        />
      ) : null}
    </div>
  );
}
