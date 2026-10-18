import type { OpeningFamily } from '@/api/openings';




export type OpeningSuggestion =
  | { kind: 'family'; name: string; code: string }
  | { kind: 'opening'; name: string; eco: string };


export const OPENING_SUGGESTIONS_LIMIT = 8;


export function openingFilterOf(
  suggestion: OpeningSuggestion,
): { family: string } | { opening: string } {
  return suggestion.kind === 'family' ? { family: suggestion.name } : { opening: suggestion.name };
}


export function openingSuggestionLabel(suggestion: OpeningSuggestion): string {
  return suggestion.name;
}


function codeContains(code: string, query: string): boolean {
  const wanted = /^([a-e])(\d{2})$/.exec(query);
  if (!wanted) return code.toLowerCase().includes(query);
  return code
    .toLowerCase()
    .split(',')
    .map((part) => part.trim())
    .some((part) => {
      const range = /^([a-e])(\d{2})-([a-e])(\d{2})$/.exec(part);
      if (!range) return part === query;
      const [, fromLetter, fromNumber, toLetter, toNumber] = range;
      if (fromLetter !== wanted[1] || toLetter !== wanted[1]) return false;
      return Number(wanted[2]) >= Number(fromNumber) && Number(wanted[2]) <= Number(toNumber);
    });
}


function popularFirst(families: readonly OpeningFamily[]): OpeningSuggestion[] {
  return [...families]
    .sort((left, right) => right.variants - left.variants)
    .slice(0, OPENING_SUGGESTIONS_LIMIT)
    .map((family) => ({ kind: 'family', name: family.name, code: family.code }));
}


export function openingSuggestions(
  input: string,
  families: readonly OpeningFamily[],
): OpeningSuggestion[] {
  const query = input.trim().toLowerCase();
  if (!query) return popularFirst(families);

  const matches: OpeningSuggestion[] = [];
  for (const family of families) {
    const familyHit = family.name.toLowerCase().includes(query) || codeContains(family.code, query);
    if (familyHit) matches.push({ kind: 'family', name: family.name, code: family.code });
    for (const item of family.items) {
      if (item.name.toLowerCase().includes(query) || item.eco.toLowerCase() === query) {
        matches.push({ kind: 'opening', name: item.name, eco: item.eco });
      }
    }
    if (matches.length >= OPENING_SUGGESTIONS_LIMIT * 4) break;
  }

  
  
  const order = (suggestion: OpeningSuggestion) => (suggestion.kind === 'family' ? 0 : 1);
  return matches
    .sort((left, right) => order(left) - order(right))
    .slice(0, OPENING_SUGGESTIONS_LIMIT);
}
