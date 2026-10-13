import { fenOfSetup, type PositionSetup } from '@/lib/board-setup';




export const HISTORY_LIMIT = 100;


export interface SetupHistory {
  states: readonly PositionSetup[];
  index: number;
}


export function historyOf(setup: PositionSetup): SetupHistory {
  return { states: [setup], index: 0 };
}


export function currentSetup(history: SetupHistory): PositionSetup {
  return history.states[history.index];
}


export function canUndo(history: SetupHistory): boolean {
  return history.index > 0;
}


export function canRedo(history: SetupHistory): boolean {
  return history.index < history.states.length - 1;
}


export function pushHistory(history: SetupHistory, setup: PositionSetup): SetupHistory {
  if (fenOfSetup(setup) === fenOfSetup(currentSetup(history))) return history;
  
  const states = [...history.states.slice(0, history.index + 1), setup];
  
  const kept = states.slice(-HISTORY_LIMIT);
  return { states: kept, index: kept.length - 1 };
}


export function undoHistory(history: SetupHistory): SetupHistory {
  return canUndo(history) ? { ...history, index: history.index - 1 } : history;
}


export function redoHistory(history: SetupHistory): SetupHistory {
  return canRedo(history) ? { ...history, index: history.index + 1 } : history;
}
