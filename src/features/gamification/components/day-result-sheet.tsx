import { Link } from 'wouter';
import type { GamificationDay } from '@/api/gamification';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { buttonVariants } from '@/components/ui/button';
import { PebbleCounter } from '@/features/gamification/components/level-ring';
import { RESULT_ACHIEVEMENTS_LIMIT } from '@/features/gamification/constants';
import { useResultSeen } from '@/features/gamification/hooks/use-gamification';
import { fill } from '@/features/gamification/utils/format';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function DayResultSheet({ day, streak }: { day: GamificationDay; streak: number }) {
  const resultSeen = useResultSeen();
  const result = day.result;
  const open = Boolean(result) && day.resultSeen === false;

  if (!result) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) resultSeen.mutate();
      }}
    >
      <DialogContent layer="viewport" className="max-w-md">
        <div className="flex w-full items-start justify-between gap-3">
          <DialogTitle className="text-[19px] font-semibold text-ink">
            {day.state === 'full' ? STR.gamification.result.full : STR.gamification.result.title}
          </DialogTitle>
          <button
            type="button"
            aria-label={STR.gamification.result.close}
            onClick={() => resultSeen.mutate()}
            className="hit-target grid size-7 shrink-0 place-items-center rounded-md text-ink-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
          >
            ×
          </button>
        </div>

        <div className="mt-3 flex w-full flex-col gap-4">
          <div className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2">
            <span className="text-sm text-ink-2">{STR.gamification.profile.streak}</span>
            <span className="figure text-lg font-semibold text-ink">{streak}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-[15px] font-semibold text-ink">{STR.gamification.result.xp}</p>
            {result.parts.map((part) => (
              <div key={part.code} className="flex items-center justify-between text-[15px]">
                <span className="text-ink-2">{part.label}</span>
                <span className="figure text-ink">+{part.xp}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
              <span>{STR.gamification.result.total}</span>
              <span className="figure">+{result.xp}</span>
            </div>
          </div>

          {result.pebbles > 0 ? (
            <PebbleCounter amount={result.pebbles} className="self-start" />
          ) : null}

          {result.achievements.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-[15px] font-semibold text-ink">
                {STR.gamification.result.achievements}
              </p>
              {result.achievements.slice(0, RESULT_ACHIEVEMENTS_LIMIT).map((achievement) => (
                <div key={achievement.code} className="flex items-center gap-2 text-[15px]">
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-full"
                    style={{ backgroundColor: achievement.color }}
                  />
                  <span className="min-w-0 flex-1 truncate">{achievement.title}</span>
                  <span className="figure text-ink-2">
                    {fill(STR.gamification.ach.reward, {
                      xp: achievement.xp,
                      pebbles: achievement.pebbles,
                    })}
                  </span>
                </div>
              ))}
              {result.achievements.length > RESULT_ACHIEVEMENTS_LIMIT ? (
                <p className="text-[14px] text-ink-3">
                  {fill(STR.gamification.result.moreAch, {
                    count: result.achievements.length - RESULT_ACHIEVEMENTS_LIMIT,
                  })}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Link href={ROUTES.review} className={cn(buttonVariants({ size: 'sm' }))}>
              {STR.gamification.result.review}
            </Link>
            <Link
              href={ROUTES.trainingRoom}
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
            >
              {STR.gamification.result.more}
            </Link>
            <Link
              href={ROUTES.profile}
              className="ml-auto text-[14px] text-ink-2 underline-offset-2 hover:underline"
            >
              {STR.gamification.result.profile}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
