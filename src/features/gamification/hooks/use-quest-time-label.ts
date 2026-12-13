import { useMemo } from 'react';
import { questTimeLeft } from '@/features/gamification/utils/quest-time';
import { fill } from '@/features/gamification/utils/format';
import { STR } from '@/ui/strings';


export function useQuestTimeLabel(date: string | null | undefined): string | null {
  return useMemo(() => {
    const left = questTimeLeft(date, new Date());
    if (!left) return null;

    if (left.kind === 'minutes')
      return fill(STR.gamification.day.timeLeftMinutes, { minutes: left.value });
    if (left.kind === 'hours')
      return fill(STR.gamification.day.timeLeftHours, { hours: left.value });
    return fill(STR.gamification.day.timeLeftDays, { days: left.value });
  }, [date]);
}
