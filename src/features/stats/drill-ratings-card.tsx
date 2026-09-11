import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { STR } from '@/ui/strings';
import { useDrillAndPuzzleRatings } from './use-drill-ratings';


function ModeRow({ label, rating, games }: { label: string; rating: number; games: number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface-2/60 px-3 py-2">
      <span className="text-sm text-ink">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="tabular text-lg font-semibold text-ink">{rating}</span>
        <span className="tabular text-xs text-ink-faint">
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
        <p className="text-sm text-ink-muted">{STR.stats.modesEmpty}</p>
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
          <p className="mt-1 text-xs text-ink-faint">{STR.stats.puzzleHint}</p>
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
