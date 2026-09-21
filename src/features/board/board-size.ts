import { create } from 'zustand';
import { devtools } from 'zustand/middleware';




export const BOARD_SIZE_KEY = 'ctp.boardSize.v1';


export const BOARD_SIZE_MIN_PX = 240;
export const BOARD_SIZE_MAX_PX = 1200;


export const BOARD_SIZE_STEP_PX = 32;


export const BOARD_SIZE_MIN_SHARE = 0.5;


export function clampBoardSize(size: number): number {
  return Math.min(BOARD_SIZE_MAX_PX, Math.max(BOARD_SIZE_MIN_PX, Math.round(size)));
}


export interface BoardSizeLimits {
  min: number;
  max: number;
}


export function boardSizeLimits(available: number): BoardSizeLimits {
  const layout = available > 0 ? available : BOARD_SIZE_MAX_PX;
  const max = Math.max(BOARD_SIZE_MIN_PX, Math.round(layout));
  return { min: Math.max(BOARD_SIZE_MIN_PX, Math.round(max * BOARD_SIZE_MIN_SHARE)), max };
}


export function sanitizeBoardSize(raw: unknown): number | null {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return null;
  return clampBoardSize(raw);
}


function storage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}


export function readStoredBoardSize(): number | null {
  const raw = storage()?.getItem(BOARD_SIZE_KEY) ?? null;
  return raw === null ? null : sanitizeBoardSize(Number(raw));
}


function writeStoredBoardSize(size: number | null): void {
  const store = storage();
  if (!store) return;
  try {
    if (size === null) store.removeItem(BOARD_SIZE_KEY);
    else store.setItem(BOARD_SIZE_KEY, String(size));
  } catch {
    
  }
}

interface BoardSizeState {
  
  size: number | null;
  
  setSize: (size: number | null) => void;
}

export const useBoardSizeStore = create<BoardSizeState>()(
  devtools(
    (set) => ({
      
      
      size: readStoredBoardSize(),
      setSize: (size) => {
        const next = size === null ? null : clampBoardSize(size);
        writeStoredBoardSize(next);
        set({ size: next });
      },
    }),
    { name: 'board-size', enabled: import.meta.env.DEV },
  ),
);
