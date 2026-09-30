import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import {
  DEFAULT_DRILL_MODE,
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillEco,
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
  const stats = useDrillStats()[kind];
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const filter: DrillFilter = {
    q: normalizeDrillQuery(query),
    eco: normalizeDrillEco(eco),
  };

  const clearFilter = useCallback(() => {
    setQuery('');
    setEco('');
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
    filter,
    hasFilter: hasDrillFilter(filter),
    clearFilter,
  };
}
