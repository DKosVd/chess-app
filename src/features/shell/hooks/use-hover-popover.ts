import { useEffect, useRef, useState } from 'react';


export function useHoverPopover(delay = 140) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | null>(null);

  const cancel = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => cancel, []);

  const show = () => {
    cancel();
    setOpen(true);
  };

  const hide = () => {
    cancel();
    timer.current = window.setTimeout(() => setOpen(false), delay);
  };

  return { open, setOpen, show, hide };
}
