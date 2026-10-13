import type { DrillPlayerSuggestion } from '@/api/drills';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';




export function matchingPlayerName(
  input: string,
  suggestions: readonly DrillPlayerSuggestion[],
): string | undefined {
  const query = input.trim().toLowerCase();
  if (!query) return undefined;
  return suggestions.find((suggestion) => suggestion.name.trim().toLowerCase() === query)?.name;
}


export function playerGamesText(games: number): string {
  return `${games} ${pluralForm(games, STR.drills.playerGames)}`;
}


export function playerSuggestionLabel(suggestion: DrillPlayerSuggestion): string {
  return `${suggestion.name} — ${playerGamesText(suggestion.games)}`;
}
