import { useId } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import type { AnalysisTarget } from '@/features/analysis/constants';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';


export function TaskNextRow({
  onNext,
  label,
  disabled = false,
  analysis = null,
  reward = null,
  className,
}: {
  onNext: () => void;
  
  label: string;
  disabled?: boolean;
  
  analysis?: AnalysisTarget | null;
  
  reward?: number | null;
  className?: string;
}) {
  const rewardId = useId();
  const rewardText =
    reward && reward > 0 ? fill(STR.taskActions.xpGain, { xp: String(reward) }) : null;

  return (
    <div className={cn('flex w-full flex-wrap items-stretch gap-2', className)}>
      <Button
        type="button"
        variant="success"
        size="sm"
        className="min-w-0 flex-1"
        disabled={disabled}
        onClick={onNext}
        aria-describedby={rewardText ? rewardId : undefined}
      >
        <ArrowRight aria-hidden="true" />
        {label}
        {rewardText ? (
          <span
            aria-hidden="true"
            className="ml-auto rounded-full bg-black/15 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums"
          >
            {rewardText}
          </span>
        ) : null}
      </Button>
      {rewardText ? (
        <span id={rewardId} className="sr-only">
          {rewardText}
        </span>
      ) : null}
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
