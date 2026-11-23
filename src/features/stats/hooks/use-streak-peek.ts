import { useCallback, useEffect, useRef, useState } from 'react';
import { STREAK_PEEK_CLOSE_MS } from '@/features/stats/constants';


export function useStreakPeek() {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  
  const pointerOpened = useRef(false);

  const cancelClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      pointerOpened.current = false;
      setOpen(false);
    }, STREAK_PEEK_CLOSE_MS);
  }, [cancelClose]);

  const openNow = useCallback(() => {
    cancelClose();
    pointerOpened.current = true;
    setOpen(true);
  }, [cancelClose]);

  const openDetails = useCallback(() => {
    cancelClose();
    setOpen(false);
    setDetailsOpen(true);
  }, [cancelClose]);

  const onOpenChange = useCallback(
    (next: boolean) => {
      cancelClose();
      if (!next) pointerOpened.current = false;
      setOpen(next);
    },
    [cancelClose],
  );

  const shouldPreventAutoFocus = useCallback(() => pointerOpened.current, []);

  useEffect(() => cancelClose, [cancelClose]);

  return {
    open,
    detailsOpen,
    setDetailsOpen,
    openNow,
    scheduleClose,
    cancelClose,
    openDetails,
    onOpenChange,
    shouldPreventAutoFocus,
  };
}
