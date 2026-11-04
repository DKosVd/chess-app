
export type VerdictTone = 'success' | 'warning' | 'danger';

export const VERDICT_TONE_CLASS: Record<VerdictTone, string> = {
  success: 'border-good-edge bg-good-soft text-good-text',
  warning: 'border-hint-edge bg-hint-soft text-hint-text',
  danger: 'border-miss-edge bg-miss-soft text-miss-text',
};


export const VERDICT_REGION_CLASS: Record<'success' | 'danger', string> = {
  success: 'border-good bg-good text-on-good',
  danger: 'border-miss bg-miss text-on-miss',
};


export const STATUS_STRIP_CLASS =
  'flex min-h-10 items-center rounded-md border px-2.5 py-1.5 text-sm font-semibold';


export const NEUTRAL_TONE_CLASS = 'border-border bg-surface-3 text-ink-2';


export const QUIET_TONE_CLASS = 'border-border bg-surface-2 text-ink-3';


export const TONE = {
  neutral: NEUTRAL_TONE_CLASS,
  quiet: QUIET_TONE_CLASS,
  accent: 'border-accent-edge bg-accent-soft text-accent-text',
  premium: 'border-gold-edge bg-gold-soft text-gold-text',
  success: VERDICT_TONE_CLASS.success,
  warning: VERDICT_TONE_CLASS.warning,
  danger: VERDICT_TONE_CLASS.danger,
  info: 'border-info-edge bg-info-soft text-info-text',
  live: 'border-live-edge bg-live-soft text-live-text',
} as const;

export type ToneName = keyof typeof TONE;
