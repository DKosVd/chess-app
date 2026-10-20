import { useCallback, useEffect, useMemo, useRef, useState } from 'react';


export const HOVER_CLOSE_MS = 150;


const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

export interface CourseSettingsHelp {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  
  triggerProps: {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
  };
  
  contentProps: {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
  };
}

export function useCourseSettingsHelp(): CourseSettingsHelp {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(0);

  const hoverable = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(HOVER_QUERY).matches,
    [],
  );

  const cancelClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = 0;
  }, []);

  useEffect(() => cancelClose, [cancelClose]);

  const openByHover = useCallback(() => {
    if (!hoverable) return;
    cancelClose();
    setOpen(true);
  }, [cancelClose, hoverable]);

  const closeByHover = useCallback(() => {
    if (!hoverable) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), HOVER_CLOSE_MS);
  }, [cancelClose, hoverable]);

  return {
    open,
    onOpenChange: setOpen,
    triggerProps: { onMouseEnter: openByHover, onMouseLeave: closeByHover },
    contentProps: { onMouseEnter: cancelClose, onMouseLeave: closeByHover },
  };
}
