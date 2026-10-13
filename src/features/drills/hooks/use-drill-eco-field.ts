import { useCallback, useState, type KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { normalizeDrillEco } from '@/features/drills/constants';
import { ecoSuggestions, type EcoSuggestion } from '@/features/drills/utils/eco-suggestions';
import { openingsQueryOptions } from '@/features/drills/api/queries';



export interface EcoSuggestionList {
  suggestions: EcoSuggestion[];
  
  isSearching: boolean;
  
  invalid: boolean;
  
  open: boolean;
  
  activeIndex: number;
  onFocus: () => void;
  
  onBlur: () => void;
  
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  
  choose: (eco: string) => void;
  
  clear: () => void;
}

export function useDrillEcoField(
  value: string,
  onChange: (next: string) => void,
): EcoSuggestionList {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = useQuery(openingsQueryOptions(value));
  const suggestions = ecoSuggestions(value, query.data ?? []);

  const onFocus = useCallback(() => setOpen(true), []);
  const onBlur = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);
  const choose = useCallback(
    (eco: string) => {
      onChange(eco);
      setOpen(false);
      setActiveIndex(-1);
    },
    [onChange],
  );
  const clear = useCallback(() => onChange(''), [onChange]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setActiveIndex(-1);
        return;
      }

      if (!open || suggestions.length === 0) return;

      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((current) => {
          const step = event.key === 'ArrowDown' ? 1 : -1;
          return (current + step + suggestions.length) % suggestions.length;
        });
        return;
      }

      
      
      if (event.key === 'Enter' && activeIndex >= 0) {
        const picked = suggestions[activeIndex];
        if (!picked) return;
        event.preventDefault();
        choose(picked.eco);
      }
    },
    [open, suggestions, activeIndex, choose],
  );

  return {
    suggestions,
    isSearching: query.isFetching,
    invalid: Boolean(value.trim()) && !normalizeDrillEco(value) && suggestions.length === 0,
    open,
    activeIndex,
    onFocus,
    onBlur,
    onKeyDown,
    choose,
    clear,
  };
}
