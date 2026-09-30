import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { normalizeDrillEco } from './constants';
import { ecoSuggestions, type EcoSuggestion } from './eco-suggestions';
import { openingsQueryOptions } from './queries';



export interface EcoSuggestionList {
  suggestions: EcoSuggestion[];
  
  isSearching: boolean;
  
  invalid: boolean;
  
  open: boolean;
  onFocus: () => void;
  
  onBlur: () => void;
  
  choose: (eco: string) => void;
  
  clear: () => void;
}

export function useDrillEcoField(
  value: string,
  onChange: (next: string) => void,
): EcoSuggestionList {
  const [open, setOpen] = useState(false);
  const query = useQuery(openingsQueryOptions(value));
  const suggestions = ecoSuggestions(value, query.data ?? []);

  const onFocus = useCallback(() => setOpen(true), []);
  const onBlur = useCallback(() => setOpen(false), []);
  const choose = useCallback(
    (eco: string) => {
      onChange(eco);
      setOpen(false);
    },
    [onChange],
  );
  const clear = useCallback(() => onChange(''), [onChange]);

  return {
    suggestions,
    isSearching: query.isFetching,
    invalid: Boolean(value.trim()) && !normalizeDrillEco(value) && suggestions.length === 0,
    open,
    onFocus,
    onBlur,
    choose,
    clear,
  };
}
