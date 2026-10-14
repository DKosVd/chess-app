import { useEffect, type RefObject } from 'react';
import { pieceAriaLabel } from '@/features/board/utils/piece-aria';


const DRAGGABLE_SELECTOR = '[aria-roledescription="draggable"]';

const SQUARE_SELECTOR = '[data-square]';

const PIECE_SELECTOR = '[data-piece]';

const LIVE_REGION_SELECTOR = '[id^="DndLiveRegion"]';


export function useBoardA11y(
  rootRef: RefObject<HTMLElement | null>,
  hintId: string,
  fen: string,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const namePieces = () => {
      for (const piece of root.querySelectorAll<HTMLElement>(DRAGGABLE_SELECTOR)) {
        const label = pieceAriaLabel(
          piece.querySelector(PIECE_SELECTOR)?.getAttribute('data-piece') ?? null,
          piece.closest(SQUARE_SELECTOR)?.getAttribute('data-square') ?? null,
        );
        if (!label) continue;
        if (piece.getAttribute('aria-label') !== label) piece.setAttribute('aria-label', label);
        if (piece.getAttribute('aria-describedby') !== hintId) {
          piece.setAttribute('aria-describedby', hintId);
        }
      }
      for (const live of document.querySelectorAll<HTMLElement>(LIVE_REGION_SELECTOR)) {
        if (live.getAttribute('aria-hidden') !== 'true') live.setAttribute('aria-hidden', 'true');
      }
    };

    namePieces();
    const observer = new MutationObserver(namePieces);
    observer.observe(root, { childList: true, subtree: true, attributes: true });
    return () => observer.disconnect();
  }, [rootRef, hintId, fen]);
}
