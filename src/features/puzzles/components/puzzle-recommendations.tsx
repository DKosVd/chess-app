import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  PUZZLE_GAME_FORMS,
  PUZZLE_RECOMMENDATIONS_TITLE_ID,
  PUZZLE_SECTION_ICONS,
  formatRatingDelta,
  puzzleRunHref,
  themeIcon,
  themeLabel,
} from '@/features/puzzles/constants';
import { PuzzleListRow } from './puzzle-list-row';
import { PuzzleSectionHeader } from './puzzle-section-header';
import { useWeakThemes } from '@/features/puzzles/hooks/use-weak-themes';




function PuzzleRecommendationsHeader() {
  return (
    <PuzzleSectionHeader
      id={PUZZLE_RECOMMENDATIONS_TITLE_ID}
      icon={PUZZLE_SECTION_ICONS.recommend}
      title={STR.puzzles.recommendTitle}
      lead={STR.puzzles.recommendLead}
    />
  );
}


function PuzzleRecommendationsBody() {
  const weak = useWeakThemes();

  if (weak.length === 0) return null;

  return (
    <section
      aria-labelledby={PUZZLE_RECOMMENDATIONS_TITLE_ID}
      className="flex flex-col gap-4 border-t border-border pt-6"
    >
      <PuzzleRecommendationsHeader />
      <ul className="flex flex-col divide-y divide-border">
        {weak.map((row) => (
          <PuzzleListRow
            key={row.tag}
            href={puzzleRunHref({ kind: 'theme', token: row.tag })}
            label={themeLabel(row.tag)}
            icon={themeIcon(row.tag)}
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
