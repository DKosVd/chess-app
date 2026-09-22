import { useCallback, useState } from 'react';
import { useSearch } from 'wouter';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import {
  DEFAULT_DRILL_MODE,
  IMPLEMENTED_DRILL_MODES,
  canStorm,
  hasDrillFilter,
  normalizeDrillQuery,
  parseDrillFilter,
} from './constants';
import { useModeSettings } from './drill-settings';
import { useDrillStats } from './use-drill-stats';


export function useDrillSetup(kind: DrillKind) {
  const [mode, setMode] = useState<DrillMode>(DEFAULT_DRILL_MODE);
  
  
  const search = useSearch();
  const [query, setQuery] = useState(() => parseDrillFilter(search).q ?? '');
  const stats = useDrillStats()[kind];
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const filter: DrillFilter = { q: normalizeDrillQuery(query) };

  const clearFilter = useCallback(() => {
    setQuery('');
  }, []);

  return {
    mode,
    setMode,
    stats,
    settings,
    showModes,
    query,
    setQuery,
    filter,
    hasFilter: hasDrillFilter(filter),
    clearFilter,
  };
}
