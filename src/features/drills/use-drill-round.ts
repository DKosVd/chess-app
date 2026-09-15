import { useCallback, useState } from 'react';

export interface DrillRound {
  
  round: number;
  
  nextRound: () => void;
}


export function useDrillRound(): DrillRound {
  const [round, setRound] = useState(0);
  const nextRound = useCallback(() => setRound((value) => value + 1), []);
  return { round, nextRound };
}
