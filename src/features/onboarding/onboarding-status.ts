import { create } from 'zustand';


interface OnboardingStatusState {
  
  completedUserIds: readonly string[];
  mark: (userId: string) => void;
}


export const useOnboardingStatusStore = create<OnboardingStatusState>()((set) => ({
  completedUserIds: [],
  mark: (userId) =>
    set((state) =>
      state.completedUserIds.includes(userId)
        ? state
        : { completedUserIds: [...state.completedUserIds, userId] },
    ),
}));


export function useOnboardingDone(userId: string): boolean {
  return useOnboardingStatusStore((state) => state.completedUserIds.includes(userId));
}


export function markOnboardingDone(userId: string): void {
  useOnboardingStatusStore.getState().mark(userId);
}
