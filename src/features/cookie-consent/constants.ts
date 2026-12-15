
export const COOKIE_CONSENT_STORAGE_KEY = 'ctp.cookie-consent';


export const COOKIE_CHOICES = ['granted', 'declined'] as const;

export type CookieChoice = (typeof COOKIE_CHOICES)[number];
