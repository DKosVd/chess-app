import { useState } from 'react';


export function useLineText(
  text: string | null,
  
  shownByDefault = false,
) {
  const [shown, setShown] = useState(shownByDefault);
  const available = text !== null && text.length > 0;
  return {
    
    text: available && shown ? text : null,
    shown: available && shown,
    
    available,
    toggle: () => setShown((value) => !value),
  };
}
