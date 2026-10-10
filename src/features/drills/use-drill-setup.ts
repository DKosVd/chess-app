import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import {
  DEFAULT_DRILL_MODE,
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillEco,
  normalizeDrillPlayer,
  normalizeDrillQuery,
  parseDrillFilter,
} from './constants';
import { useModeSettings } from './drill-settings';
import { useDrillStats } from './use-drill-stats';


export function useDrillSetup(kind: DrillKind) {
  const [mode, setMode] = useState<DrillMode>(DEFAULT_DRILL_MODE);
  
  
  const search = useSearch();
  
  const [initial] = useState(() => parseDrillFilter(search));
  const [query, setQuery] = useState(initial.q ?? '');
  const [eco, setEco] = useState(initial.eco ?? '');
  
  const [playerDraft, setPlayerDraft] = useState(initial.player ?? '');
  const [player, setPlayer] = useState(initial.player ?? '');
  const stats = useDrillStats()[kind];
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const filter: DrillFilter = {
    q: normalizeDrillQuery(query),
    eco: normalizeDrillEco(eco),
    player: normalizeDrillPlayer(player),
  };

  const clearFilter = useCallback(() => {
    setQuery('');
    setEco('');
    setPlayerDraft('');
    setPlayer('');
  }, []);

  return {
    mode,
    setMode,
    stats,
    settings,
    showModes,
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
