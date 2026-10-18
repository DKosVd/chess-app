import { useCallback, useMemo, useState, type KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  openingSuggestions,
  type OpeningSuggestion,
} from '@/features/drills/utils/opening-suggestions';
import { openingsQueryOptions } from '@/features/drills/api/queries';



export interface OpeningFieldList {
  suggestions: OpeningSuggestion[];
  
  isLoading: boolean;
  
  open: boolean;
  
  activeIndex: number;
  onFocus: () => void;
  onBlur: () => void;
  
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  
  choose: (suggestion: OpeningSuggestion) => void;
  
  clear: () => void;
}

export function useDrillOpeningField(
  value: string,
  onChoose: (suggestion: OpeningSuggestion) => void,
  onClear: () => void,
): OpeningFieldList {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = useQuery(openingsQueryOptions());
  
  
  const suggestions = useMemo(
    () => openingSuggestions(value, query.data ?? []),
    [value, query.data],
  );

  const onFocus = useCallback(() => setOpen(true), []);
  const onBlur = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);
  const choose = useCallback(
    (suggestion: OpeningSuggestion) => {
      onChoose(suggestion);
      setOpen(false);
      setActiveIndex(-1);
    },
    [onChoose],
  );
  const clear = useCallback(() => {
    onClear();
    setOpen(false);
    setActiveIndex(-1);
  }, [onClear]);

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
        choose(picked);
      }
    },
    [open, suggestions, activeIndex, choose],
  );

  return {
    suggestions,
    isLoading: query.isLoading,
    open,
    activeIndex,
    onFocus,
    onBlur,
    onKeyDown,
    choose,
    clear,
  };
}
