import { create } from 'zustand';
import { devtools } from 'zustand/middleware';




export const PUZZLE_AUTO_NEXT_KEY = 'ctp.puzzleAutoNext.v1';


function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}


export function sanitizePuzzleAutoNext(raw: unknown): boolean {
  return raw === 'true';
}


export function readStoredPuzzleAutoNext(): boolean {
  return sanitizePuzzleAutoNext(storage()?.getItem(PUZZLE_AUTO_NEXT_KEY) ?? null);
}


export function writeStoredPuzzleAutoNext(autoNext: boolean): void {
  const store = storage();
  if (!store) return;
  try {
    if (autoNext) store.setItem(PUZZLE_AUTO_NEXT_KEY, 'true');
    else store.removeItem(PUZZLE_AUTO_NEXT_KEY);
  } catch {
    
  }
}

interface PuzzleAutoNextState {
  autoNext: boolean;
  setAutoNext: (enabled: boolean) => void;
}

export const usePuzzleAutoNextStore = create<PuzzleAutoNextState>()(
  devtools(
    (set) => ({
      
      
      autoNext: readStoredPuzzleAutoNext(),
      setAutoNext: (autoNext) => {
        writeStoredPuzzleAutoNext(autoNext);
        set({ autoNext });
      },
    }),
    { name: 'puzzle-auto-next', enabled: import.meta.env.DEV },
  ),
);


function syncFromStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== PUZZLE_AUTO_NEXT_KEY) return;
  usePuzzleAutoNextStore.setState({ autoNext: readStoredPuzzleAutoNext() });
}


const WIRED_ON_WINDOW = '__ctpPuzzleAutoNextWired';

type AutoNextWindow = Window & { [WIRED_ON_WINDOW]?: boolean };

if (typeof window !== 'undefined' && !(window as AutoNextWindow)[WIRED_ON_WINDOW]) {
  (window as AutoNextWindow)[WIRED_ON_WINDOW] = true;
  window.addEventListener('storage', syncFromStorage);
}


export function usePuzzleAutoNext(): boolean {
  return usePuzzleAutoNextStore((state) => state.autoNext);
}


export function usePuzzleAutoNextToggle() {
  const autoNext = usePuzzleAutoNextStore((state) => state.autoNext);
  const setAutoNext = usePuzzleAutoNextStore((state) => state.setAutoNext);

  return { autoNext, setAutoNext };
}
