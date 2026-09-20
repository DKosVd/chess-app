import { useCallback, useState } from 'react';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';


export interface BoardSettingsMenuState {
  
  open: boolean;
  setOpen: (open: boolean) => void;
  
  flipped: boolean;
  
  canSave: boolean;
  
  flip: () => void;
}


export function useBoardSettingsMenu(): BoardSettingsMenuState {
  const { prefs, setPrefs, canSave } = useBoardPrefs();
  const [open, setOpen] = useState(false);
  const flipped = prefs.boardOrientation === 'black';

  const flip = useCallback(() => {
    setPrefs({ boardOrientation: flipped ? 'white' : 'black' });
  }, [flipped, setPrefs]);

  return { open, setOpen, flipped, canSave, flip };
}
