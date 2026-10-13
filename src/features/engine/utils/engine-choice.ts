import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { EngineNet } from '@/features/engine/constants';




export const ENGINE_CHOICE_KEY = 'ctp.engineChoice.v1';


export const DEFAULT_ENGINE_NET: EngineNet = 'lite';


export function sanitizeEngineNet(raw: unknown): EngineNet {
  return raw === 'full' || raw === 'lite' ? raw : DEFAULT_ENGINE_NET;
}

interface EngineChoiceState {
  net: EngineNet;
  setNet: (net: EngineNet) => void;
}

export const useEngineChoiceStore = create<EngineChoiceState>()(
  persist(
    devtools(
      (set) => ({
        net: DEFAULT_ENGINE_NET,
        setNet: (net) => set({ net: sanitizeEngineNet(net) }),
      }),
      { name: 'engine-choice', enabled: import.meta.env.DEV },
    ),
    {
      name: ENGINE_CHOICE_KEY,
      merge: (persisted, current) => ({
        ...current,
        net: sanitizeEngineNet((persisted as { net?: unknown } | undefined)?.net),
      }),
    },
  ),
);


export function engineNetChoice(): EngineNet {
  return useEngineChoiceStore.getState().net;
}


export function rememberEngineNet(net: EngineNet): void {
  useEngineChoiceStore.getState().setNet(sanitizeEngineNet(net));
}
