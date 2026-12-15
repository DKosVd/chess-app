import { type CookieChoice } from '@/features/cookie-consent/constants';
import { useCookieConsentStore } from '@/features/cookie-consent/hooks/cookie-consent-store';

export interface CookieConsentView {
  
  choice: CookieChoice | null;
  
  visible: boolean;
  decide: (choice: CookieChoice) => void;
  close: () => void;
}


export function useCookieConsent(): CookieConsentView {
  const record = useCookieConsentStore((state) => state.record);
  const open = useCookieConsentStore((state) => state.open);
  const decide = useCookieConsentStore((state) => state.decide);
  const close = useCookieConsentStore((state) => state.close);

  return {
    choice: record?.choice ?? null,
    visible: record === null || open,
    decide,
    close,
  };
}
