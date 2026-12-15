import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { LEGAL_DOC_PATHS, LEGAL_DOC_TITLES } from '@/features/legal/constants';
import { useCookieConsent } from '@/features/cookie-consent/hooks/use-cookie-consent';
import { STR } from '@/ui/strings';

const BANNER_LINK =
  'text-accent-text underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none';


export function CookieBanner() {
  const { visible, choice, decide, close } = useCookieConsent();
  if (!visible) return null;

  return (
    <section
      aria-label={STR.cookieConsent.title}
      data-cookie-banner
      
      className="fixed inset-x-0 bottom-20 z-40 px-4 lg:bottom-6"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-[var(--shadow-2)] sm:p-5">
        <p className="text-base font-semibold text-ink">{STR.cookieConsent.title}</p>
        <p className="text-[15px] text-ink-2">{STR.cookieConsent.body}</p>
        <p className="text-[15px] text-ink-2">{STR.cookieConsent.analytics}</p>
        <p className="text-[15px] text-ink-2">
          {STR.cookieConsent.detailsLead}{' '}
          <Link href={LEGAL_DOC_PATHS.cookies} className={BANNER_LINK}>
            {LEGAL_DOC_TITLES.cookies}
          </Link>{' '}
          {STR.cookieConsent.detailsJoin}{' '}
          <Link href={LEGAL_DOC_PATHS.privacy} className={BANNER_LINK}>
            {LEGAL_DOC_TITLES.privacy}
          </Link>
          .
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" className="hit-target" onClick={() => decide('granted')}>
            {STR.cookieConsent.allow}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="hit-target"
            onClick={() => decide('declined')}
          >
            {STR.cookieConsent.decline}
          </Button>
          
          {choice ? (
            <Button size="sm" variant="ghost" className="hit-target" onClick={close}>
              {STR.cookieConsent.close}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
