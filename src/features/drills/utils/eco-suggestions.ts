import type { OpeningEntry } from '@/api/openings';
import { STR } from '@/ui/strings';




export interface EcoSuggestion {
  
  eco: string;
  
  name: string;
  
  label?: string;
}


export const ECO_SUGGESTIONS_LIMIT = 8;


function popularFamilies(): EcoSuggestion[] {
  return Object.entries(STR.drills.ecoFamilies).map(([eco, label]) => ({
    eco,
    name: '',
    label,
  }));
}


export function ecoSuggestions(input: string, entries: readonly OpeningEntry[]): EcoSuggestion[] {
  const merged = new Map<string, EcoSuggestion>();
  for (const family of popularFamilies()) merged.set(family.eco, family);
  for (const entry of entries) {
    const known = merged.get(entry.eco);
    merged.set(entry.eco, {
      eco: entry.eco,
      name: entry.name,
      ...(known?.label ? { label: known.label } : null),
    });
  }

  const query = input.trim().toLowerCase();
  const all = [...merged.values()];
  
  
  if (!query) return all;

  return all
    .filter(
      (suggestion) =>
        suggestion.eco.toLowerCase().startsWith(query) ||
        suggestion.name.toLowerCase().includes(query) ||
        suggestion.label?.toLowerCase().includes(query),
    )
    .slice(0, ECO_SUGGESTIONS_LIMIT);
}


export function ecoSuggestionLabel(suggestion: EcoSuggestion): string {
  const name = suggestion.label ?? suggestion.name;
  return name ? `${suggestion.eco} — ${name}` : suggestion.eco;
}
