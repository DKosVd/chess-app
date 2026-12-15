import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { COOKIE_CONSENT_STORAGE_KEY } from '@/features/cookie-consent/constants';
import { useCookieConsentStore } from '@/features/cookie-consent/hooks/cookie-consent-store';
import { parseCookieConsent } from '@/features/cookie-consent/utils/cookie-consent-mode';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { LEGAL } from '@/ui/legal';
import { STR } from '@/ui/strings';

const banner = () => screen.queryByRole('region', { name: STR.cookieConsent.title });


function storedChoice() {
  return parseCookieConsent(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
}


async function openLegalAsGuest() {
  await renderApp(ROUTES.legalPrivacy, { as: null });
  await screen.findByText('1. Общие положения');
}

describe('Cookie-баннер', () => {
  it('гость видит баннер до выбора и может отклонить аналитику', async () => {
    const user = userEvent.setup();
    await openLegalAsGuest();

    const region = banner();
    expect(region).toBeInTheDocument();
    
    
    expect(
      within(region as HTMLElement).getByRole('link', { name: STR.legal.docs.cookies }),
    ).toBeInTheDocument();
    expect(
      within(region as HTMLElement).getByRole('link', { name: STR.legal.docs.privacy }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STR.cookieConsent.decline }));

    expect(banner()).not.toBeInTheDocument();
    expect(storedChoice()).toMatchObject({ choice: 'declined', revision: LEGAL.revision });
  });

  it('если выбор уже сделан, баннер не показывается', async () => {
    useCookieConsentStore.setState({
      record: { choice: 'granted', at: '2026-12-15T10:00:00.000Z', revision: LEGAL.revision },
      open: false,
    });
    await openLegalAsGuest();

    expect(banner()).not.toBeInTheDocument();
  });

  it('«Настройки cookie» в подвале открывают баннер снова, решение можно сменить', async () => {
    const user = userEvent.setup();
    await openLegalAsGuest();
    await user.click(screen.getByRole('button', { name: STR.cookieConsent.decline }));
    expect(banner()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STR.cookieConsent.settings }));
    expect(banner()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.cookieConsent.close })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STR.cookieConsent.allow }));
    expect(banner()).not.toBeInTheDocument();
    expect(storedChoice()?.choice).toBe('granted');
  });

  it('в настройках раздел «Cookie и аналитика» показывает состояние и меняет решение', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.settings);

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: STR.cookieConsent.settingsSectionTitle,
      }),
    ).toBeInTheDocument();
    
    
    const row = document.querySelector('[data-setting="cookie-consent"]') as HTMLElement;
    expect(within(row).getByText(STR.cookieConsent.state.undecided)).toBeInTheDocument();

    await user.click(within(row).getByRole('button', { name: STR.cookieConsent.allow }));

    expect(within(row).getByText(STR.cookieConsent.state.granted)).toBeInTheDocument();
    expect(storedChoice()?.choice).toBe('granted');
  });
});
