import { useCallback, useState } from 'react';


export interface BoardFlipState {
  
  flipped: boolean;
  
  flip: () => void;
}


export function useBoardFlip(): BoardFlipState {
  const [flipped, setFlipped] = useState(false);

  const flip = useCallback(() => {
    setFlipped((on) => !on);
  }, []);

  return { flipped, flip };
}
