import { useCallback, useState } from 'react';
import type { DrillKind, DrillMode } from '@/api/drills';
import { canStorm, DEFAULT_DRILL_MODE, IMPLEMENTED_DRILL_KINDS } from './constants';


export function useDrillPicker() {
  const [kind, setKind] = useState<DrillKind>(IMPLEMENTED_DRILL_KINDS[0]);
  const [mode, setMode] = useState<DrillMode>(DEFAULT_DRILL_MODE);

  const pickKind = useCallback((next: DrillKind) => {
    setKind(next);
    
    if (!canStorm(next)) setMode('single');
  }, []);

  const pickMode = useCallback((next: DrillMode) => setMode(next), []);

  return { kind, mode, pickKind, pickMode, stormAllowed: canStorm(kind) };
}
