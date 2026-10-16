import { STR } from '@/ui/strings';




export interface RunTally {
  total: number;
  solved: number;
}


export type RunMood = 'happy' | 'thoughtful';


export function moodOf({ total, solved }: RunTally): RunMood {
  return total > 0 && solved * 2 > total ? 'happy' : 'thoughtful';
}


export function leadOf({ total, solved }: RunTally): string {
  if (solved === total) return STR.daily.runLeadAll;
  return solved === 0 ? STR.daily.runLeadNone : STR.daily.runLeadSome;
}
