import { create } from 'zustand';
import { devtools } from 'zustand/middleware';




export const BOARD_EXTRAS_KEY = 'ctp.boardExtras.v1';


export interface BoardExtras {
  
  drawing: boolean;
  
  annotations: boolean;
}


const DEFAULTS: BoardExtras = { drawing: true, annotations: true };


function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}


export function sanitizeBoardExtras(raw: unknown): BoardExtras {
  if (typeof raw !== 'string' || raw === '') return DEFAULTS;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULTS;
  }
  if (typeof parsed !== 'object' || parsed === null) return DEFAULTS;

  const value = parsed as { drawing?: unknown; annotations?: unknown };
  return {
    
    
    drawing: value.drawing !== false,
    annotations: value.annotations !== false,
  };
}


export function readStoredBoardExtras(): BoardExtras {
  return sanitizeBoardExtras(storage()?.getItem(BOARD_EXTRAS_KEY) ?? null);
}


export function writeStoredBoardExtras(extras: BoardExtras): void {
  const store = storage();
  if (!store) return;
  try {
    if (extras.drawing && extras.annotations) store.removeItem(BOARD_EXTRAS_KEY);
    else store.setItem(BOARD_EXTRAS_KEY, JSON.stringify(extras));
  } catch {
    
  }
}

interface BoardExtrasState extends BoardExtras {
  setDrawing: (enabled: boolean) => void;
  setAnnotations: (enabled: boolean) => void;
}

export const useBoardExtrasStore = create<BoardExtrasState>()(
  devtools(
    (set, get) => ({
      
      
      ...readStoredBoardExtras(),
      setDrawing: (drawing) => {
        writeStoredBoardExtras({ drawing, annotations: get().annotations });
        set({ drawing });
      },
      setAnnotations: (annotations) => {
        writeStoredBoardExtras({ drawing: get().drawing, annotations });
        set({ annotations });
      },
    }),
    { name: 'board-extras', enabled: import.meta.env.DEV },
  ),
);


function syncFromStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== BOARD_EXTRAS_KEY) return;
  useBoardExtrasStore.setState(readStoredBoardExtras());
}


const WIRED_ON_WINDOW = '__ctpBoardExtrasWired';

type ExtrasWindow = Window & { [WIRED_ON_WINDOW]?: boolean };

if (typeof window !== 'undefined' && !(window as ExtrasWindow)[WIRED_ON_WINDOW]) {
  (window as ExtrasWindow)[WIRED_ON_WINDOW] = true;
  window.addEventListener('storage', syncFromStorage);
}


export function useBoardDrawing(): boolean {
  return useBoardExtrasStore((state) => state.drawing);
}


export function useMoveAnnotations(): boolean {
  return useBoardExtrasStore((state) => state.annotations);
}


export function useBoardExtras() {
  const drawing = useBoardExtrasStore((state) => state.drawing);
  const annotations = useBoardExtrasStore((state) => state.annotations);
  const setDrawing = useBoardExtrasStore((state) => state.setDrawing);
  const setAnnotations = useBoardExtrasStore((state) => state.setAnnotations);

  return { drawing, annotations, setDrawing, setAnnotations };
}
