import type { Side } from '@/features/board/utils/chess-utils';




export interface TimeControl {
  
  minutes: number;
  
  incrementSeconds: number;
}


const TIME_CONTROL_PATTERN = /^(\d{1,3})\+(\d{1,3})$/;


export function parseTimeControl(value: string | null | undefined): TimeControl | null {
  const match = TIME_CONTROL_PATTERN.exec((value ?? '').trim());
  if (!match) return null;
  const minutes = Number(match[1]);
  const incrementSeconds = Number(match[2]);
  
  if (minutes <= 0) return null;
  return { minutes, incrementSeconds };
}


export function baseClockMs(control: TimeControl): number {
  return control.minutes * 60_000;
}


export function incrementMs(control: TimeControl): number {
  return control.incrementSeconds * 1000;
}


export function formatClock(ms: number): string {
  const left = Math.max(0, ms);
  const totalSeconds = Math.floor(left / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (left < 10_000) {
    const tenths = Math.floor((left % 1000) / 100);
    return `0:${String(totalSeconds).padStart(2, '0')}.${tenths}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}


export function timeControlLabel(control: TimeControl): string {
  return `${control.minutes}+${control.incrementSeconds}`;
}


export function otherSide(side: Side): Side {
  return side === 'w' ? 'b' : 'w';
}
