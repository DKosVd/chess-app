import { useEffect } from 'react';




export interface HistoryKeyboardActions {
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  
  toVariation?: (direction: 1 | -1) => void;
}


function isTypingTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  const tag = element.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable;
}

export function useHistoryKeyboard(
  { toStart, toPrev, toNext, toEnd, toVariation }: HistoryKeyboardActions,
  
  active = true,
): void {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      
      
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          '[role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper]',
        )
      ) {
        return;
      }
      
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTypingTarget(event.target)) return;

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          toPrev();
          return;
        case 'ArrowRight':
          event.preventDefault();
          toNext();
          return;
        case 'Home':
          event.preventDefault();
          toStart();
          return;
        case 'End':
          event.preventDefault();
          toEnd();
          return;
        case 'ArrowUp':
          if (!toVariation) return;
          event.preventDefault();
          toVariation(-1);
          return;
        case 'ArrowDown':
          if (!toVariation) return;
          event.preventDefault();
          toVariation(1);
          return;
        default:
          return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toStart, toPrev, toNext, toEnd, toVariation, active]);
}
