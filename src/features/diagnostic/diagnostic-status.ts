

function storageKey(userId: string): string {
  return `ctp.groupKnown.v1.${userId}`;
}


export function isGroupKnown(userId: string | undefined): boolean {
  if (!userId) return false;
  try {
    return localStorage.getItem(storageKey(userId)) === '1';
  } catch {
    return false;
  }
}


export function markGroupKnown(userId: string): void {
  try {
    localStorage.setItem(storageKey(userId), '1');
  } catch {
    
  }
}
