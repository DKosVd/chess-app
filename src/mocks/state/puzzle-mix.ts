import type { PuzzleMixStrategy } from '@/api/profile';




export const DEFAULT_PUZZLE_MIX_STRATEGY: PuzzleMixStrategy = 'WEAKEST';


const strategyByUser = new Map<string, PuzzleMixStrategy>();


export function mixStrategyOf(userId: string): PuzzleMixStrategy {
  return strategyByUser.get(userId) ?? DEFAULT_PUZZLE_MIX_STRATEGY;
}


export function setMixStrategy(userId: string, strategy: PuzzleMixStrategy): void {
  strategyByUser.set(userId, strategy);
}


export function resetPuzzleMixState(): void {
  strategyByUser.clear();
}
