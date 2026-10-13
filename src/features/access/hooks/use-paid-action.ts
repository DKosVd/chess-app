import { useCallback } from 'react';
import type { AccessFeature } from '@/features/access/constants';
import { usePaidGateStore } from './paid-gate-store';
import { useAccess } from './use-access';


export function usePaidAction(feature: AccessFeature): {
  locked: boolean;
  
  guard: (action: () => void) => void;
  
  ask: () => void;
} {
  const access = useAccess();
  const askPaid = usePaidGateStore((state) => state.ask);
  const locked = !access.canAccess(feature);

  const guard = useCallback(
    (action: () => void) => {
      if (locked) {
        askPaid(feature);
        return;
      }
      action();
    },
    [locked, askPaid, feature],
  );

  const ask = useCallback(() => askPaid(feature), [askPaid, feature]);

  return { locked, guard, ask };
}
