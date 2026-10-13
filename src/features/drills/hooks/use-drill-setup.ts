import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillColor, DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import {
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillEco,
  normalizeDrillPlayer,
  normalizeDrillQuery,
  parseDrillFilter,
  parseDrillMode,
} from '@/features/drills/constants';
import { useModeSettings } from '@/features/drills/utils/drill-settings';


export function useDrillSetup(kind: DrillKind) {
  
  
  const search = useSearch();
  
  
  
  
  const [mode, setMode] = useState<DrillMode>(() => parseDrillMode(kind, search));
  
  const [initial] = useState(() => parseDrillFilter(search));
  const [query, setQuery] = useState(initial.q ?? '');
  const [eco, setEco] = useState(initial.eco ?? '');
  
  const [playerDraft, setPlayerDraft] = useState(initial.player ?? '');
  const [player, setPlayer] = useState(initial.player ?? '');
  
  const [color, setColor] = useState<DrillColor | undefined>(initial.color);
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const filter: DrillFilter = {
    q: normalizeDrillQuery(query),
    eco: normalizeDrillEco(eco),
    player: normalizeDrillPlayer(player),
    color,
  };

  const clearFilter = useCallback(() => {
    setQuery('');
    setEco('');
    setPlayerDraft('');
    setPlayer('');
    
    setColor(undefined);
  }, []);

  return {
    mode,
    setMode,
    settings,
    showModes,
    color,
    setColor,
    query,
    setQuery,
    eco,
    setEco,
    playerDraft,
    setPlayerDraft,
    player,
    setPlayer,
    filter,
    hasFilter: hasDrillFilter(filter),
    clearFilter,
  };
}
