import { useEffect } from 'react';
import { useCookieConsentStore } from '@/features/cookie-consent/hooks/cookie-consent-store';
import { loadMetrika, METRIKA_COUNTER_ID } from '@/features/cookie-consent/utils/metrika';


export function useAnalyticsConsent(): void {
  const granted = useCookieConsentStore((state) => state.record?.choice === 'granted');

  useEffect(() => {
    if (!granted || METRIKA_COUNTER_ID === null) return;
    loadMetrika(METRIKA_COUNTER_ID);
  }, [granted]);
}
