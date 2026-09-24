import { useMemo } from 'react';
import { boardLookOf, type BoardLook } from './appearance';
import { useBoardPrefs } from './use-board-prefs';


export function useBoardLook(): BoardLook {
  const { prefs } = useBoardPrefs();
  return useMemo(
    () => boardLookOf(prefs.appearance, prefs.pieceSet),
    [prefs.appearance, prefs.pieceSet],
  );
}
