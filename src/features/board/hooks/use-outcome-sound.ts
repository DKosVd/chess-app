import { useCallback } from 'react';
import { playBoardSound } from '@/features/board/utils/sound';
import { useBoardSoundStore } from './sound-store';


export type OutcomeSound = 'win' | 'loss';


export function useOutcomeSound(): (outcome: OutcomeSound) => void {
  return useCallback((outcome: OutcomeSound) => {
    if (!useBoardSoundStore.getState().enabled) return;
    playBoardSound(outcome);
  }, []);
}
