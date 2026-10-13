


export function mondayIso(): string {
  const d = new Date();
  const day = d.getDay() || 7; 
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dayN = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dayN}`;
}



const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

export function shortDate(iso: string): string {
  const match = ISO_DATE.exec(iso);
  if (!match) return iso;
  return `${match[3]}.${match[2]}`;
}


export const ACCURACY_GOOD = 80;
export const ACCURACY_MISS = 50;


export const ACCURACY_TONE_CLASS = {
  good: 'text-good-text',
  miss: 'text-miss-text',
  none: 'text-ink',
} as const;

export function accuracySign(percent: number): keyof typeof ACCURACY_TONE_CLASS {
  if (percent >= ACCURACY_GOOD) return 'good';
  if (percent < ACCURACY_MISS) return 'miss';
  return 'none';
}
