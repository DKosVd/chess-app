import { create } from 'zustand';
import { devtools } from 'zustand/middleware';



import type { MoveNotation } from '@/features/board/utils/move-notation';
import { DEFAULT_MOVE_LIST_VIEW, type MoveListView } from '@/features/board/utils/move-list-view';


export const BOARD_EXTRAS_KEY = 'ctp.boardExtras.v1';


export interface BoardExtras {
  
  drawing: boolean;
  
  annotations: boolean;
  
  notation: MoveNotation;
  
  listView: MoveListView;
}


const DEFAULTS: BoardExtras = {
  drawing: true,
  annotations: true,
  notation: 'short',
  listView: DEFAULT_MOVE_LIST_VIEW,
};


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

  const value = parsed as {
    drawing?: unknown;
    annotations?: unknown;
    notation?: unknown;
    listView?: unknown;
  };
  return {
    
    
    drawing: value.drawing !== false,
    annotations: value.annotations !== false,
    
    notation: value.notation === 'long' ? 'long' : 'short',
    
    listView: value.listView === 'inline' ? 'inline' : DEFAULT_MOVE_LIST_VIEW,
  };
}


export function readStoredBoardExtras(): BoardExtras {
  return sanitizeBoardExtras(storage()?.getItem(BOARD_EXTRAS_KEY) ?? null);
}


export function writeStoredBoardExtras(extras: BoardExtras): void {
  const store = storage();
  if (!store) return;
  
  const stored: Partial<BoardExtras> = {};
  if (!extras.drawing) stored.drawing = false;
  if (!extras.annotations) stored.annotations = false;
  if (extras.notation !== DEFAULTS.notation) stored.notation = extras.notation;
  if (extras.listView !== DEFAULTS.listView) stored.listView = extras.listView;

  try {
    if (Object.keys(stored).length === 0) store.removeItem(BOARD_EXTRAS_KEY);
    else store.setItem(BOARD_EXTRAS_KEY, JSON.stringify(stored));
  } catch {
    
  }
}

interface BoardExtrasState extends BoardExtras {
  setDrawing: (enabled: boolean) => void;
  setAnnotations: (enabled: boolean) => void;
  setNotation: (notation: MoveNotation) => void;
  setListView: (view: MoveListView) => void;
}

export const useBoardExtrasStore = create<BoardExtrasState>()(
  devtools(
    (set, get) => ({
      
      
      ...readStoredBoardExtras(),
      setDrawing: (drawing) => {
        const { annotations, notation, listView } = get();
        writeStoredBoardExtras({ drawing, annotations, notation, listView });
        set({ drawing });
      },
      setAnnotations: (annotations) => {
        const { drawing, notation, listView } = get();
        writeStoredBoardExtras({ drawing, annotations, notation, listView });
        set({ annotations });
      },
      setNotation: (notation) => {
        const { drawing, annotations, listView } = get();
        writeStoredBoardExtras({ drawing, annotations, notation, listView });
        set({ notation });
      },
      setListView: (listView) => {
        const { drawing, annotations, notation } = get();
        writeStoredBoardExtras({ drawing, annotations, notation, listView });
        set({ listView });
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


export function useMoveNotation(): MoveNotation {
  return useBoardExtrasStore((state) => state.notation);
}


export function useMoveListView(): MoveListView {
  return useBoardExtrasStore((state) => state.listView);
}


export function useBoardExtras() {
  const drawing = useBoardExtrasStore((state) => state.drawing);
  const annotations = useBoardExtrasStore((state) => state.annotations);
  const notation = useBoardExtrasStore((state) => state.notation);
  const listView = useBoardExtrasStore((state) => state.listView);
  const setDrawing = useBoardExtrasStore((state) => state.setDrawing);
  const setAnnotations = useBoardExtrasStore((state) => state.setAnnotations);
  const setNotation = useBoardExtrasStore((state) => state.setNotation);
  const setListView = useBoardExtrasStore((state) => state.setListView);

  return {
    drawing,
    annotations,
    notation,
    listView,
    setDrawing,
    setAnnotations,
    setNotation,
    setListView,
  };
}
