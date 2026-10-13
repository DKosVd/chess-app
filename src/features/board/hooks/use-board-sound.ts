import { useEffect, useRef } from 'react';
import { moveBetween } from '@/features/board/utils/chess-utils';
import { playBoardSound, primeBoardSounds, soundForMove } from '@/features/board/utils/sound';
import { useBoardSoundStore } from './sound-store';


export function useBoardSound(fen: string): void {
  
  const previousRef = useRef(fen);

  
  useEffect(() => {
    const unlock = () => {
      
      if (!useBoardSoundStore.getState().enabled) return;
      primeBoardSounds();
    };
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
  }, []);

  useEffect(() => {
    const before = previousRef.current;
    if (before === fen) return;
    previousRef.current = fen;
    
    
    if (!useBoardSoundStore.getState().enabled) return;
    const kind = soundForMove(moveBetween(before, fen));
    if (kind) playBoardSound(kind);
  }, [fen]);
}
