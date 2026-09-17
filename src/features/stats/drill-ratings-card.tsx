import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';
import { useDrillAndPuzzleRatings } from './use-drill-ratings';


function ModeRow({ label, rating, games }: { label: string; rating: number; games: number }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-0.5 py-2 last:border-b-0">
      <span className="text-sm text-ink">{label}</span>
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
      <CardTitle>{STR.stats.modesTitle}</CardTitle>
      <CardDescription>{STR.stats.modesLead}</CardDescription>
    </CardHeader>
  );
}


function DrillRatingsBody() {
  const { modes, puzzle } = useDrillAndPuzzleRatings();

  return (
    <CardContent className="flex flex-col gap-2">
      {modes.length === 0 ? (
        <p className="text-sm text-ink-2">{STR.stats.modesEmpty}</p>
      ) : (
        modes.map((mode) => (
          <ModeRow
            key={mode.kind}
            label={STR.drills.kinds[mode.kind]}
            rating={mode.rating}
            games={mode.games}
          />
        ))
      )}

      {puzzle ? (
        <>
          <p className="mt-1 text-[13px] text-ink-3">{STR.stats.puzzleHint}</p>
          <ModeRow label={STR.stats.puzzleTitle} rating={puzzle.rating} games={puzzle.games} />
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
