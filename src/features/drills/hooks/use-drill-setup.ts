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
  parseDrillPgn,
} from '@/features/drills/constants';
import {
  customDrillItem,
  DEFAULT_CUSTOM_COLOR,
  type CustomGameError,
} from '@/features/drills/utils/custom-game';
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
  
  const [pgn, setPgnDraft] = useState(() => parseDrillPgn(search));
  
  const [pgnError, setPgnError] = useState<CustomGameError | null>(null);
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const custom = pgn.trim() !== '';
  
  const side: DrillColor = color ?? DEFAULT_CUSTOM_COLOR;

  
  const setPgn = useCallback((value: string) => {
    setPgnDraft(value);
    setPgnError(null);
  }, []);

  
  const validatePgn = useCallback((): boolean => {
    if (!custom) return true;
    const result = customDrillItem(pgn, side);
    if (result.ok) return true;
    setPgnError(result.error);
    return false;
  }, [custom, pgn, side]);

  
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
    pgn,
    setPgn,
    pgnError,
    custom,
    side,
    validatePgn,
  };
}
