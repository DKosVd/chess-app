import { DEFAULT_CHROME, type ChromeKind } from './chrome';




export const SIDEBAR_OPEN_VALUE = 'open';
export const SIDEBAR_CLOSED_VALUE = 'closed';


export const SIDEBAR_OPEN_BY_CHROME: Record<ChromeKind, boolean> = {
  default: true,
  board: false,
};


export function openByChrome(chrome: ChromeKind): boolean {
  return SIDEBAR_OPEN_BY_CHROME[chrome];
}


export function readStoredOpen(raw: string | null): boolean {
  if (raw === SIDEBAR_OPEN_VALUE) return true;
  if (raw === SIDEBAR_CLOSED_VALUE) return false;
  return openByChrome(DEFAULT_CHROME);
}


export function storedOpenValue(open: boolean): string {
  return open ? SIDEBAR_OPEN_VALUE : SIDEBAR_CLOSED_VALUE;
}
