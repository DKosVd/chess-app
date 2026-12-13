import { cleanup, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { useOnboardingStatusStore } from '@/features/onboarding/hooks/onboarding-status';




async function completeOnboarding() {
  await renderApp(ROUTES.onboardingFree, { as: 'free' });

  
  fireEvent.click(await screen.findByRole('checkbox', { name: STR.onboarding.noRating }));
  fireEvent.click(screen.getByRole('button', { name: STR.onboarding.budgetOptions.M30_45 }));
  fireEvent.click(screen.getByRole('button', { name: STR.onboarding.submit }));
}

describe('Онбординг: подсказка на главной', () => {
  it('FREE видит приглашение настроить профиль и переход на форму', async () => {
    
    await renderApp(ROUTES.home, { as: 'free' });

    
    expect(await screen.findByText(STR.home.onboardingPinTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.home.onboardingPinCta })).toHaveAttribute(
      'href',
      ROUTES.onboardingFree,
    );
  });

  it('платному тиру подсказка не нужна', async () => {
    
    await renderApp(ROUTES.home);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.home.onboardingPinTitle)).toBeNull();
  });

  it('после заполнения профиля подсказка исчезает и на устройстве ничего не остаётся', async () => {
    
    await completeOnboarding();

    
    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.home.onboardingPinTitle)).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('после перезагрузки страницы подсказка возвращается: признак живёт одну сессию', async () => {
    
    await completeOnboarding();
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    expect(screen.queryByText(STR.home.onboardingPinTitle)).toBeNull();

    
    cleanup();
    useOnboardingStatusStore.setState({ completedUserIds: [] });
    await renderApp(ROUTES.home, { as: 'free' });

    
    
    
    expect(await screen.findByText(STR.home.onboardingPinTitle)).toBeInTheDocument();
  });
});
