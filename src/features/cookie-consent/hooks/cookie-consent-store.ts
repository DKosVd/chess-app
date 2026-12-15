import { create } from 'zustand';
import { COOKIE_CONSENT_STORAGE_KEY, type CookieChoice } from '@/features/cookie-consent/constants';
import {
  parseCookieConsent,
  type CookieConsentRecord,
} from '@/features/cookie-consent/utils/cookie-consent-mode';
import { LEGAL } from '@/ui/legal';

type CookieConsentState = {
  
  record: CookieConsentRecord | null;
  
  open: boolean;
  decide: (choice: CookieChoice) => void;
  requestChange: () => void;
  close: () => void;
};


function initialRecord(): CookieConsentRecord | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return parseCookieConsent(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export const useCookieConsentStore = create<CookieConsentState>((set) => ({
  record: initialRecord(),
  open: false,
  decide: (choice) => {
    const record: CookieConsentRecord = {
      choice,
      at: new Date().toISOString(),
      revision: LEGAL.revision,
    };
    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      
    }
    set({ record, open: false });
  },
  requestChange: () => set({ open: true }),
  close: () => set({ open: false }),
}));
