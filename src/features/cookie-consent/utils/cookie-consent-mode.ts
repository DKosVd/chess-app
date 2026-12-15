import { COOKIE_CHOICES, type CookieChoice } from '@/features/cookie-consent/constants';


export interface CookieConsentRecord {
  choice: CookieChoice;
  
  at: string;
  
  revision: string;
}


export function parseCookieConsent(raw: string | null): CookieConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { choice, at, revision } = parsed as Partial<Record<keyof CookieConsentRecord, unknown>>;
    if (typeof choice !== 'string' || !(COOKIE_CHOICES as readonly string[]).includes(choice)) {
      return null;
    }
    if (typeof at !== 'string' || typeof revision !== 'string') return null;
    return { choice: choice as CookieChoice, at, revision };
  } catch {
    return null;
  }
}
