import { todayIsoDate } from '@/lib/today-iso';




export function pgnFileName(date: string = todayIsoDate()): string {
  return `strong-moves-${date}.pgn`;
}


export function downloadPgn(pgn: string, fileName: string = pgnFileName()): void {
  const url = URL.createObjectURL(new Blob([pgn], { type: 'application/x-chess-pgn' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
