import { LoadingArea } from '@/components/ui/loader';
import { DIVIDER_ROW } from '@/components/ui/list-row';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatsError } from './stats-error';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { formatRating } from '@/lib/rating-delta';
import { ACCURACY_TONE_CLASS, accuracySign } from '@/features/stats/utils/stats-utils';
import { useModeAccuracy, type ModeAccuracy } from '@/features/stats/hooks/use-mode-accuracy';


function ModeRow({ label, mode }: { label: string; mode: ModeAccuracy }) {
  return (
    <div className={DIVIDER_ROW}>
      <span className="text-sm text-ink">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-[14px] text-ink-3">
          {STR.drills.solved} {mode.correct} {STR.drills.ofTotal} {mode.attempted}
        </span>
        
        {mode.attempted > 0 ? (
          <span
            className={cn(
              'figure text-[17px] font-semibold',
              ACCURACY_TONE_CLASS[accuracySign(mode.percentCorrect)],
            )}
          >
            {mode.percentCorrect}%
          </span>
        ) : (
          <span className="text-[14px] text-ink-3">{STR.drills.noAttempts}</span>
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
        <span className="figure text-[17px] font-semibold text-ink">{formatRating(rating)}</span>
        <span className="figure text-[14px] text-ink-3">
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


function DrillRatingsBody() {
  const { modes, puzzle, retry } = useModeAccuracy();
  
  const status = useProfileStore((state) => state.status);
  if (status === 'loading') {
    return (
      <CardContent>
        <LoadingArea />
      </CardContent>
    );
  }

  if (status === 'error') {
    return (
      <CardContent>
        <StatsError onRetry={retry} />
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
          <p className="mt-1 text-[15px] text-ink-3">{STR.stats.puzzleHint}</p>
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
