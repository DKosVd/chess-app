import { SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { DIVIDER_ROW } from '@/components/ui/list-row';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useProfileStore } from '@/features/profile/profile-store';
import { STR } from '@/ui/strings';
import { useModeAccuracy, type ModeAccuracy } from './use-mode-accuracy';


function ModeRow({ label, mode }: { label: string; mode: ModeAccuracy }) {
  return (
    <div className={DIVIDER_ROW}>
      <span className="text-sm text-ink">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-[12px] text-ink-3">
          {STR.drills.solved} {mode.correct} {STR.drills.ofTotal} {mode.attempted}
        </span>
        
        {mode.attempted > 0 ? (
          <span className="figure text-[15px] font-semibold text-ink">{mode.percentCorrect}%</span>
        ) : (
          <span className="text-[12px] text-ink-3">{STR.drills.noAttempts}</span>
        )}
      </span>
    </div>
  );
}


function PuzzleRow({ rating, games }: { rating: number; games: number }) {
  return (
    <div className={DIVIDER_ROW}>
      <span className="text-sm text-ink">{STR.stats.puzzleTitle}</span>
      <span className="flex items-baseline gap-2">
        <span className="figure text-[15px] font-semibold text-ink">{rating}</span>
        <span className="figure text-[12px] text-ink-3">
          {games} {STR.stats.modesGames}
        </span>
      </span>
    </div>
  );
}


function DrillRatingsHeader() {
  return (
    <CardHeader>
      <CardTitle as="h2">{STR.stats.modesTitle}</CardTitle>
      <CardDescription>{STR.stats.modesLead}</CardDescription>
    </CardHeader>
  );
}


function ModeRowSkeleton() {
  return (
    <div className={DIVIDER_ROW}>
      <SkeletonText textClass="text-sm" className="w-24" />
      <span className="flex items-baseline gap-2">
        <SkeletonText textClass="text-[12px]" className="w-28" />
        <SkeletonText textClass="figure text-[15px] font-semibold" className="w-10" />
      </span>
    </div>
  );
}


function DrillRatingsBody() {
  const { modes, puzzle } = useModeAccuracy();
  
  const status = useProfileStore((state) => state.status);
  if (status === 'loading') {
    return (
      <CardContent>
        <SkeletonStatus>
          <div className="flex flex-col">
            {Array.from({ length: 4 }, (_, index) => (
              <ModeRowSkeleton key={index} />
            ))}
          </div>
        </SkeletonStatus>
      </CardContent>
    );
  }

  if (status === 'error') {
    return (
      <CardContent>
        <p role="alert" className="text-sm text-miss-text">
          {STR.stats.errorLoad}
        </p>
      </CardContent>
    );
  }

  return (
    <CardContent className="flex flex-col gap-2">
      {modes.length === 0 ? (
        <p className="text-sm text-ink-2">{STR.stats.modesEmpty}</p>
      ) : (
        modes.map((mode) => (
          <ModeRow key={mode.kind} label={STR.drills.kinds[mode.kind]} mode={mode} />
        ))
      )}

      {puzzle ? (
        <>
          <p className="mt-1 text-[13px] text-ink-3">{STR.stats.puzzleHint}</p>
          <PuzzleRow rating={puzzle.rating} games={puzzle.games} />
        </>
      ) : null}
    </CardContent>
  );
}


export function DrillRatingsCard() {
  return (
    <Card>
      <DrillRatingsHeader />
      <DrillRatingsBody />
    </Card>
  );
}
