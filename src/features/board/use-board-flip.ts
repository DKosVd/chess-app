import { useCallback, useState } from 'react';


export interface BoardFlipState {
  
  flipped: boolean;
  
  flip: () => void;
}


export function useBoardFlip(
  
  initialFlipped = false,
): BoardFlipState {
  const [flipped, setFlipped] = useState(initialFlipped);

  const flip = useCallback(() => {
    setFlipped((on) => !on);
  }, []);

  return { flipped, flip };
}
