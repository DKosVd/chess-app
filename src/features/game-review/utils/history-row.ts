import { fill } from '@/lib/fill';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';



function pad(value: number): string {
  return String(value).padStart(2, '0');
}


export function historyDateLabel(createdAt: string): string {
  const moment = new Date(createdAt);
  if (Number.isNaN(moment.getTime())) return createdAt;
  const month = STR.date.months[moment.getMonth()] ?? '';
  return fill(STR.gameReview.historyDate, {
    date: `${moment.getDate()} ${month}`,
    time: `${pad(moment.getHours())}:${pad(moment.getMinutes())}`,
  });
}


export function historyMovesLabel(plies: number): string {
  return fill(pluralForm(plies, STR.gameReview.historyMoves), { count: String(plies) });
}


export function historyRowLabel(createdAt: string, plies: number): string {
  return fill(STR.gameReview.historyRow, {
    date: historyDateLabel(createdAt),
    moves: historyMovesLabel(plies),
  });
}
