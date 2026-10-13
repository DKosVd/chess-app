import { useState } from 'react';


export interface BoardSettingsMenuState {
  
  open: boolean;
  setOpen: (open: boolean) => void;
}


export function useBoardSettingsMenu(): BoardSettingsMenuState {
  const [open, setOpen] = useState(false);

  return { open, setOpen };
}
