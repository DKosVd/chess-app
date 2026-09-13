import { create } from 'zustand';
import { devtools } from 'zustand/middleware';



export interface AnalysisHandoff {
  
  fen: string;
  
  pgn?: string;
}

interface AnalysisHandoffState {
  
  pending: AnalysisHandoff | null;
  
  handOff: (handoff: AnalysisHandoff) => void;
  
  take: () => AnalysisHandoff | null;
}

export const useAnalysisHandoffStore = create<AnalysisHandoffState>()(
  devtools(
    (set, get) => ({
      pending: null,
      handOff: (handoff) => set({ pending: handoff }),
      take: () => {
        const { pending } = get();
        if (pending) set({ pending: null });
        return pending;
      },
    }),
    { name: 'analysis-handoff' },
  ),
);
