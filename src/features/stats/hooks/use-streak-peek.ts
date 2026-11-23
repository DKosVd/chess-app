import { useCallback, useState } from 'react';
import { useHoverPeek } from '@/features/stats/hooks/use-hover-peek';


export function useStreakPeek() {
  const hover = useHoverPeek();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const openDetails = useCallback(() => {
    hover.closeNow();
    setDetailsOpen(true);
  }, [hover]);

  return {
    ...hover,
    detailsOpen,
    setDetailsOpen,
    openDetails,
  };
}
