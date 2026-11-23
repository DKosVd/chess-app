import { Check, Lock, Trophy } from '@phosphor-icons/react';
import type { EventReward } from '@/api/events';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function RewardCard({ reward }: { reward: EventReward }) {
  const granted = reward.state === 'GRANTED';

  return (
    <Card className="flex items-start gap-3 p-3">
      <div
        aria-hidden="true"
        className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border bg-surface-2"
      >
        {reward.previewUrl ? (
          <img src={reward.previewUrl} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="line-clamp-2 text-sm font-medium text-ink">{reward.title}</span>
          {reward.isMain ? (
            <Badge variant="accent" size="sm">
              {STR.events.rewardMain}
            </Badge>
          ) : null}
        </div>
        <p className="line-clamp-2 text-[14px] text-ink-3">{reward.description}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[14px] text-ink-3">
          <Trophy aria-hidden="true" className="size-3.5 shrink-0" />
          {STR.events.rewardFor} {reward.requiredLevels} {STR.events.rewardLevels}
          <Badge
            variant={granted ? 'success' : 'quiet'}
            size="sm"
            className={cn('ml-auto', granted ? null : 'text-ink-3')}
          >
            {granted ? (
              <>
                <Check aria-hidden="true" className="size-3" />
                {STR.events.rewardGranted}
              </>
            ) : (
              <>
                <Lock aria-hidden="true" className="size-3" />
                {STR.events.rewardLocked}
              </>
            )}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
