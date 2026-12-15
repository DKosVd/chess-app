import { useCookieConsentStore } from '@/features/cookie-consent/hooks/cookie-consent-store';
import { STR } from '@/ui/strings';


export function CookieSettingsButton() {
  const requestChange = useCookieConsentStore((state) => state.requestChange);

  return (
    <button
      type="button"
      onClick={requestChange}
      className="hit-target text-[15px] text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
    >
      {STR.cookieConsent.settings}
    </button>
  );
}
