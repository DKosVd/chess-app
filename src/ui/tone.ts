
export type VerdictTone = 'success' | 'warning' | 'danger';

export const VERDICT_TONE_CLASS: Record<VerdictTone, string> = {
  success: 'border-good/30 bg-good/10 text-good',
  warning: 'border-hint/30 bg-hint/10 text-hint',
  danger: 'border-miss/30 bg-miss/10 text-miss',
};


export const NEUTRAL_TONE_CLASS = 'border-border bg-surface-3 text-ink-2';


export const QUIET_TONE_CLASS = 'border-border bg-surface-2 text-ink-3';
