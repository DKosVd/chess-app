import type { PositionResult } from '@/api/session';


export type ThemeTaskOutcome = 'SOLVED' | 'SKIPPED' | 'FAILED';


export function outcomeOfAttempt(result: PositionResult): ThemeTaskOutcome {
  if (result.startsWith('SOLVED')) return 'SOLVED';
  return result === 'SKIPPED' ? 'SKIPPED' : 'FAILED';
}
