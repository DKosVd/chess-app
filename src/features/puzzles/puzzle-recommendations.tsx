import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  PUZZLE_GAME_FORMS,
  PUZZLE_RECOMMENDATIONS_TITLE_ID,
  formatRatingDelta,
  puzzleRunHref,
  themeLabel,
} from './constants';
import { PuzzleListRow } from './puzzle-list-row';
import { useWeakThemes } from './use-weak-themes';




function PuzzleRecommendationsHeader() {
  return (
    <div className="flex flex-col gap-1">
      <h2
        id={PUZZLE_RECOMMENDATIONS_TITLE_ID}
        className="text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink"
      >
        {STR.puzzles.recommendTitle}
      </h2>
      <p className="max-w-[68ch] text-[13px] text-ink-3">{STR.puzzles.recommendLead}</p>
    </div>
  );
}


function PuzzleRecommendationsBody() {
  const weak = useWeakThemes();

  if (weak.length === 0) return null;

  return (
    <section
      aria-labelledby={PUZZLE_RECOMMENDATIONS_TITLE_ID}
      className="flex flex-col gap-3 border-t border-border pt-4"
    >
      <PuzzleRecommendationsHeader />
      <ul className="flex flex-col divide-y divide-border">
        {weak.map((row) => (
          <PuzzleListRow
            key={row.tag}
            href={puzzleRunHref({ kind: 'theme', token: row.tag })}
            label={themeLabel(row.tag)}
            metric={`${STR.puzzles.cardRatingLabel}: ${row.rating}`}
            
            note={`${formatRatingDelta(-row.deficit)} ${STR.puzzles.deficitNote} · ${row.games} ${pluralForm(row.games, PUZZLE_GAME_FORMS)}`}
            tone="miss"
          />
        ))}
      </ul>
    </section>
  );
}


export function PuzzleRecommendations() {
  return <PuzzleRecommendationsBody />;
}
