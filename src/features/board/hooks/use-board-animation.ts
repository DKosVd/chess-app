import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { moveBetween } from '@/features/board/utils/chess-utils';
import { BOARD_ANIMATION_MS, CAPTURE_FADE_OPACITY } from '@/features/board/constants';
import { useReducedMotion } from './use-reduced-motion';


export interface BoardAnimation {
  
  captureFade: CaptureFade;
  
  positionKey: number;
  
  viaDrag: React.RefObject<boolean>;
}


type CaptureFade = Record<string, CSSProperties> | undefined;


const NO_FADE = undefined;


export function useBoardAnimation(fen: string): BoardAnimation {
  const reduced = useReducedMotion();
  const [state, setState] = useState<{ fen: string; captureFade: CaptureFade }>({
    fen,
    captureFade: NO_FADE,
  });
  const [positionKey, setPositionKey] = useState(0);
  
  const previousRef = useRef(fen);
  
  const viaDrag = useRef(false);

  useEffect(() => {
    const before = previousRef.current;
    if (before === fen) return;
    previousRef.current = fen;
    const move = moveBetween(before, fen);
    
    
    const dragged = viaDrag.current;
    viaDrag.current = false;

    if (move?.captured && !dragged && !reduced) {
      setState({
        fen,
        captureFade: {
          [move.to]: {
            opacity: CAPTURE_FADE_OPACITY,
            transition: `opacity ${BOARD_ANIMATION_MS}ms ease-out`,
          },
        },
      });
      
      const timer = window.setTimeout(
        () => setState({ fen, captureFade: NO_FADE }),
        BOARD_ANIMATION_MS,
      );
      return () => window.clearTimeout(timer);
    }

    setState({ fen, captureFade: NO_FADE });
    
    
    if (!move) setPositionKey((key) => key + 1);
    return undefined;
  }, [fen, reduced]);

  
  
  const captureFade = state.fen === fen ? state.captureFade : NO_FADE;

  return {
    captureFade,
    positionKey,
    viaDrag,
  };
}
