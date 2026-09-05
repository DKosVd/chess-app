
function storageKey(userId: string): string {
  return `ctp.onboarding.${userId}`;
}

export function isOnboardingDone(userId: string): boolean {
  try {
    return localStorage.getItem(storageKey(userId)) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingDone(userId: string): void {
  try {
    localStorage.setItem(storageKey(userId), '1');
  } catch {
    
  }
}
