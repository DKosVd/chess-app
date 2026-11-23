import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';

interface DragState {
  pointerId: number;
  startY: number;
  startOffset: number;
  moved: boolean;
}


export function usePlanMapPan(contentHeight: number, focusY: number) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const pannedRef = useRef(false);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  
  
  const [smooth, setSmooth] = useState(false);

  const bottom = Math.min(0, viewportHeight - contentHeight);
  
  const focusOffset = Math.min(0, Math.max(bottom, viewportHeight / 2 - focusY));

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const measure = () => setViewportHeight(element.clientHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setOffset((current) => {
      if (!pannedRef.current) return focusOffset;
      return Math.min(0, Math.max(bottom, current));
    });
  }, [bottom, focusOffset]);

  
  
  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  
  
  
  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      
      if (bottom >= 0) return;
      
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const lineHeight =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1;
      const next = Math.min(0, Math.max(bottom, offsetRef.current - event.deltaY * lineHeight));
      
      if (next === offsetRef.current) return;
      event.preventDefault();
      offsetRef.current = next;
      setSmooth(true);
      setOffset(next);
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [bottom]);

  const onPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    suppressClickRef.current = false;
    setSmooth(false);
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset: offsetRef.current,
      moved: false,
    };
  }, []);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const delta = event.clientY - drag.startY;
      if (!drag.moved && Math.abs(delta) > 4) {
        drag.moved = true;
        pannedRef.current = true;
        setDragging(true);
        viewportRef.current?.setPointerCapture?.(event.pointerId);
      }
      if (!drag.moved) return;
      event.preventDefault();
      setOffset(Math.min(0, Math.max(bottom, drag.startOffset + delta)));
    },
    [bottom],
  );

  const finishDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) suppressClickRef.current = true;
    dragRef.current = null;
    setDragging(false);
    viewportRef.current?.releasePointerCapture?.(event.pointerId);
  }, []);

  const onClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  
  
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (bottom >= 0) return;
      const page = Math.max(120, viewportHeight * 0.8);
      const delta =
        event.key === 'ArrowUp'
          ? 64
          : event.key === 'ArrowDown'
            ? -64
            : event.key === 'PageUp'
              ? page
              : event.key === 'PageDown'
                ? -page
                : event.key === 'Home'
                  ? -offsetRef.current
                  : event.key === 'End'
                    ? bottom - offsetRef.current
                    : null;
      if (delta === null) return;
      const next = Math.min(0, Math.max(bottom, offsetRef.current + delta));
      if (next === offsetRef.current) return;
      event.preventDefault();
      offsetRef.current = next;
      setSmooth(true);
      setOffset(next);
    },
    [bottom, viewportHeight],
  );

  return {
    viewportRef,
    viewportHeight,
    offset,
    dragging,
    smooth,
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp: finishDrag,
    onPointerCancel: finishDrag,
    onClickCapture,
  };
}
