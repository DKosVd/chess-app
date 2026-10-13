import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { playBoardSound, primeBoardSounds } from '@/features/board/utils/sound';




export const BOARD_SOUND_KEY = 'ctp.boardSound.v1';


const OFF = 'off';


function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}


export function sanitizeBoardSound(raw: unknown): boolean {
  return raw !== OFF;
}


export function readStoredBoardSound(): boolean {
  return sanitizeBoardSound(storage()?.getItem(BOARD_SOUND_KEY) ?? null);
}


export function writeStoredBoardSound(enabled: boolean): void {
  const store = storage();
  if (!store) return;
  try {
    if (enabled) store.removeItem(BOARD_SOUND_KEY);
    else store.setItem(BOARD_SOUND_KEY, OFF);
  } catch {
    
  }
}

interface BoardSoundState {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}

export const useBoardSoundStore = create<BoardSoundState>()(
  devtools(
    (set) => ({
      
      
      enabled: readStoredBoardSound(),
      setEnabled: (enabled) => {
        writeStoredBoardSound(enabled);
        
        
        
        if (enabled) {
          primeBoardSounds();
          playBoardSound('move');
        }
        set({ enabled });
      },
    }),
    { name: 'board-sound', enabled: import.meta.env.DEV },
  ),
);


function syncFromStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== BOARD_SOUND_KEY) return;
  useBoardSoundStore.setState({ enabled: readStoredBoardSound() });
}


const WIRED_ON_WINDOW = '__ctpBoardSoundWired';


type SoundWindow = Window & { [WIRED_ON_WINDOW]?: boolean };


if (typeof window !== 'undefined' && !(window as SoundWindow)[WIRED_ON_WINDOW]) {
  (window as SoundWindow)[WIRED_ON_WINDOW] = true;
  window.addEventListener('storage', syncFromStorage);
}


export function useBoardSoundSetting() {
  const enabled = useBoardSoundStore((state) => state.enabled);
  const setEnabled = useBoardSoundStore((state) => state.setEnabled);

  return { enabled, setEnabled };
}
