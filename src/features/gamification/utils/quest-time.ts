
export interface QuestTimeLeft {
  kind: 'minutes' | 'hours' | 'days';
  value: number;
}


export function questDayEnd(date: string): Date | null {
  
  
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!match) return null;
  const [, year, month, day] = match;
  const end = new Date(Number(year), Number(month) - 1, Number(day) + 1);
  return Number.isNaN(end.getTime()) ? null : end;
}


export function questTimeLeft(date: string | null | undefined, now: Date): QuestTimeLeft | null {
  if (!date) return null;
  const end = questDayEnd(date);
  if (!end) return null;

  const ms = end.getTime() - now.getTime();
  if (ms <= 0) return null;

  const minutes = Math.ceil(ms / 60_000);
  if (minutes < 60) return { kind: 'minutes', value: minutes };

  const hours = Math.ceil(ms / 3_600_000);
  if (hours <= 24) return { kind: 'hours', value: hours };

  return { kind: 'days', value: Math.ceil(hours / 24) };
}
