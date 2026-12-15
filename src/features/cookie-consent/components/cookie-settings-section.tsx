import { Cookie } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { SettingRow, SettingSection } from '@/features/board-prefs/components/setting-row';
import { useCookieConsent } from '@/features/cookie-consent/hooks/use-cookie-consent';
import { STR } from '@/ui/strings';


export function CookieSettingsSection() {
  const { choice, decide } = useCookieConsent();
  const stateLabel =
    choice === null ? STR.cookieConsent.state.undecided : STR.cookieConsent.state[choice];

  return (
    <SettingSection title={STR.cookieConsent.settingsSectionTitle}>
      <SettingRow
        icon={<Cookie />}
        title={STR.cookieConsent.settingsTitle}
        hint={STR.cookieConsent.settingsHint}
        marker="cookie-consent"
        layout="stacked"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={choice === 'granted' ? 'default' : 'secondary'}
            aria-pressed={choice === 'granted'}
            onClick={() => decide('granted')}
          >
            {STR.cookieConsent.allow}
          </Button>
          <Button
            size="sm"
            variant={choice === 'declined' ? 'default' : 'secondary'}
            aria-pressed={choice === 'declined'}
            onClick={() => decide('declined')}
          >
            {STR.cookieConsent.decline}
          </Button>
          <span role="status" className="text-xs text-ink-2">
            {stateLabel}
          </span>
        </div>
      </SettingRow>
    </SettingSection>
  );
}
