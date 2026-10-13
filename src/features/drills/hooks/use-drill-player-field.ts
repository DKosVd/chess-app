import { useCallback, useState, type KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DRILL_PLAYER_MIN_QUERY, type DrillPlayerSuggestion } from '@/api/drills';
import { drillPlayersQueryOptions } from '@/features/drills/api/queries';



export interface PlayerSuggestionList {
  suggestions: DrillPlayerSuggestion[];
  
  isSearching: boolean;
  
  invalid: boolean;
  
  open: boolean;
  
  activeIndex: number;
  onFocus: () => void;
  
  onBlur: () => void;
  
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  
  choose: (name: string) => void;
  
  clear: () => void;
}

export function useDrillPlayerField(
  value: string,
  onChoose: (name: string) => void,
): PlayerSuggestionList {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = useQuery(drillPlayersQueryOptions(value));
  const suggestions = query.data ?? [];

  const onFocus = useCallback(() => setOpen(true), []);
  const onBlur = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);
  const choose = useCallback(
    (name: string) => {
      onChoose(name);
      setOpen(false);
      setActiveIndex(-1);
    },
    [onChoose],
  );
  const clear = useCallback(() => onChoose(''), [onChoose]);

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
        choose(picked.name);
      }
    },
    [open, suggestions, activeIndex, choose],
  );

  return {
    suggestions,
    isSearching: query.isFetching,
    
    
    invalid:
      value.trim().length >= DRILL_PLAYER_MIN_QUERY &&
      !query.isFetching &&
      suggestions.length === 0,
    open,
    activeIndex,
    onFocus,
    onBlur,
    onKeyDown,
    choose,
    clear,
  };
}
