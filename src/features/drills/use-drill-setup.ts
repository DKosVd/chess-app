import { useState } from 'react';
import type { DrillKind, DrillMode } from '@/api/drills';
import { canStorm, DEFAULT_DRILL_MODE, IMPLEMENTED_DRILL_MODES } from './constants';
import { useModeSettings } from './drill-settings';
import { useDrillAxisStats } from './use-drill-ratings';


export function useDrillSetup(kind: DrillKind) {
  const [mode, setMode] = useState<DrillMode>(DEFAULT_DRILL_MODE);
  const axis = useDrillAxisStats()[kind];
  const settings = useModeSettings(mode);
  const showModes = canStorm(kind) && IMPLEMENTED_DRILL_MODES.length > 1;

  return { mode, setMode, axis, settings, showModes };
}
