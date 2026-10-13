import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { BoardAppearancePatch } from '@/api/profile';
import {
  ACCENT_ORDER,
  SHADOW_ORDER,
  normalizePieceSize,
} from '@/features/board-prefs/utils/appearance';




export const BOARD_APPEARANCE_KEY = 'ctp.boardAppearance.v1';


function pick<T extends string>(order: readonly T[], raw: unknown): T | undefined {
  return typeof raw === 'string' && (order as readonly string[]).includes(raw)
    ? (raw as T)
    : undefined;
}


export function sanitizeBoardAppearancePatch(raw: unknown): Partial<BoardAppearancePatch> {
  const source = (raw ?? {}) as Record<string, unknown>;
  const active = pick(ACCENT_ORDER, source.active);
  const dots = pick(ACCENT_ORDER, source.dots);
  const shadow = pick(SHADOW_ORDER, source.shadow);
  
  
  const size = normalizePieceSize(source.size);
  return {
    ...(active ? { active } : {}),
    ...(dots ? { dots } : {}),
    ...(shadow ? { shadow } : {}),
    ...(size !== undefined ? { size } : {}),
  };
}

interface BoardAppearanceState {
  
  appearance: Partial<BoardAppearancePatch>;
  setAppearance: (patch: Partial<BoardAppearancePatch>) => void;
}

export const useBoardAppearanceStore = create<BoardAppearanceState>()(
  persist(
    devtools(
      (set) => ({
        appearance: {},
        setAppearance: (patch) => set({ appearance: sanitizeBoardAppearancePatch(patch) }),
      }),
      { name: 'board-appearance', enabled: import.meta.env.DEV },
    ),
    {
      name: BOARD_APPEARANCE_KEY,
      merge: (persisted, current) => ({
        ...current,
        appearance: sanitizeBoardAppearancePatch(
          (persisted as { appearance?: unknown } | undefined)?.appearance,
        ),
      }),
    },
  ),
);
