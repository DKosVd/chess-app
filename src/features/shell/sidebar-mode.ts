


export const SIDEBAR_OPEN_VALUE = 'open';
export const SIDEBAR_CLOSED_VALUE = 'closed';


export const SIDEBAR_DEFAULT_OPEN = true;


export function readStoredOpen(raw: string | null): boolean {
  if (raw === SIDEBAR_OPEN_VALUE) return true;
  if (raw === SIDEBAR_CLOSED_VALUE) return false;
  return SIDEBAR_DEFAULT_OPEN;
}


export function storedOpenValue(open: boolean): string {
  return open ? SIDEBAR_OPEN_VALUE : SIDEBAR_CLOSED_VALUE;
}
