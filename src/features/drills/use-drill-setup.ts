import { useCallback, useState } from 'react';
import type { DrillFilter, DrillKind, DrillMode } from '@/api/drills';
import {
  DEFAULT_DRILL_MODE,
  IMPLEMENTED_DRILL_MODES,
  blankToUndefined,
  canStorm,
  hasDrillFilter,
} from './constants';
import { useModeSettings } from './drill-settings';
import { useDrillAxisStats } from './use-drill-ratings';


export function useDrillSetup(kind: DrillKind) {
  const [mode, setMode] = useState<DrillMode>(DEFAULT_DRILL_MODE);
  const [opening, setOpening] = useState('');
  const [player, setPlayer] = useState('');
  const axis = useDrillAxisStats()[kind];
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  
  const filter: DrillFilter = {
    opening: blankToUndefined(opening),
    player: blankToUndefined(player),
  };

  const clearFilter = useCallback(() => {
    setOpening('');
    setPlayer('');
  }, []);

  return {
    mode,
    setMode,
    axis,
    settings,
    showModes,
    opening,
    setOpening,
    player,
    setPlayer,
    filter,
    hasFilter: hasDrillFilter(filter),
    clearFilter,
  };
}
