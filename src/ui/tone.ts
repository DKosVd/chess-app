
export type VerdictTone = 'success' | 'warning' | 'danger';

export const VERDICT_TONE_CLASS: Record<VerdictTone, string> = {
  success: 'border-good-edge bg-good-soft text-good-text',
  warning: 'border-hint-edge bg-hint-soft text-hint-text',
  danger: 'border-miss-edge bg-miss-soft text-miss-text',
};


export const NEUTRAL_TONE_CLASS = 'border-border bg-surface-3 text-ink-2';


export const QUIET_TONE_CLASS = 'border-border bg-surface-2 text-ink-3';
