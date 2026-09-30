import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  PUZZLE_CARD_GRID,
  PUZZLE_GAME_FORMS,
  PUZZLE_GROUP_ICONS,
  PUZZLE_RECOMMENDATIONS_TITLE_ID,
  puzzleRunHref,
  themeLabel,
} from './constants';
import { PuzzleCard } from './puzzle-card';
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
      <ul className={PUZZLE_CARD_GRID}>
        {weak.map((row) => (
          <PuzzleCard
            key={row.tag}
            href={puzzleRunHref({ kind: 'theme', token: row.tag })}
            label={themeLabel(row.tag)}
            badge={`${row.games} ${pluralForm(row.games, PUZZLE_GAME_FORMS)}`}
            rating={String(row.rating)}
            icon={PUZZLE_GROUP_ICONS.theme}
          />
        ))}
      </ul>
    </section>
  );
}


export function PuzzleRecommendations() {
  return <PuzzleRecommendationsBody />;
}
