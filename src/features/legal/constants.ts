import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export const LEGAL_DOC_IDS = [
  'privacy',
  'cookies',
  'offer',
  'feedbackConsent',
  'orderConsent',
  'advertisingConsent',
  'promotionConsent',
] as const;

export type LegalDocId = (typeof LEGAL_DOC_IDS)[number];


export const LEGAL_DOC_PATHS: Record<LegalDocId, string> = {
  privacy: ROUTES.legalPrivacy,
  cookies: ROUTES.legalCookies,
  offer: ROUTES.legalOffer,
  feedbackConsent: ROUTES.legalConsentFeedback,
  orderConsent: ROUTES.legalConsentOrder,
  advertisingConsent: ROUTES.legalConsentAdvertising,
  promotionConsent: ROUTES.legalConsentPromotion,
};


export const LEGAL_DOC_DATE_KIND: Record<LegalDocId, 'revision' | 'effective'> = {
  privacy: 'revision',
  cookies: 'revision',
  offer: 'effective',
  feedbackConsent: 'revision',
  orderConsent: 'revision',
  advertisingConsent: 'revision',
  promotionConsent: 'revision',
};


export const LEGAL_DOC_TITLES: Record<LegalDocId, string> = {
  privacy: STR.legal.docs.privacy,
  cookies: STR.legal.docs.cookies,
  offer: STR.legal.docs.offer,
  feedbackConsent: STR.legal.docs.feedbackConsent,
  orderConsent: STR.legal.docs.orderConsent,
  advertisingConsent: STR.legal.docs.advertisingConsent,
  promotionConsent: STR.legal.docs.promotionConsent,
};


export const LEGAL_FOOTER_DOCS: readonly LegalDocId[] = ['privacy', 'cookies', 'offer'];


export function legalDocOf(location: string): LegalDocId | null {
  const path = location.split('?')[0].replace(/\/+$/u, '');
  return LEGAL_DOC_IDS.find((id) => LEGAL_DOC_PATHS[id] === path) ?? null;
}
