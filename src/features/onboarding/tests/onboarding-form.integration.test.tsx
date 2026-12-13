import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import type { FreeOnboardingInput } from '@/api/onboarding';
import { HTTP_STATUS } from '@/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { useOnboardingStatusStore } from '@/features/onboarding/hooks/onboarding-status';



const OB = STR.onboarding;


function captureOnboarding(): { current: FreeOnboardingInput | null } {
  const captured = { current: null as FreeOnboardingInput | null };
  server.use(
    http.post('/api/v1/onboarding/free', async ({ request }) => {
      captured.current = (await request.json()) as FreeOnboardingInput;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return captured;
}


async function openForm() {
  await renderApp(ROUTES.onboardingFree, { as: 'free' });
  await screen.findByRole('button', { name: OB.submit });
}


function alerts(): string[] {
  return screen.queryAllByRole('alert').map((node) => node.textContent?.trim() ?? '');
}

describe('Онбординг: проверка формы', () => {
  beforeEach(() => {
    useOnboardingStatusStore.setState({ completedUserIds: [] });
  });

  it('пустая форма объясняет каждое незаполненное место', async () => {
    
    const user = userEvent.setup();
    await openForm();

    
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    await waitFor(() => expect(alerts()).toHaveLength(2));
    expect(alerts()).toEqual([OB.errorRatingRequired, OB.errorBudget]);
    expect(window.location.pathname).toBe(ROUTES.onboardingFree);
  });

  it('рейтинг вне диапазона — ошибка диапазона', async () => {
    
    const user = userEvent.setup();
    await openForm();

    
    await user.type(screen.getByLabelText(OB.ratingLabel), '100');
    await user.click(screen.getByRole('button', { name: OB.budgetOptions.M20_30 }));
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    await waitFor(() => expect(alerts()).toEqual([OB.errorRatingRange]));
  });

  it('мусор в поле рейтинга не уходит на сервер', async () => {
    
    const user = userEvent.setup();
    await openForm();
    await user.click(screen.getByRole('button', { name: OB.budgetOptions.M20_30 }));

    
    fireEvent.change(screen.getByLabelText(OB.ratingLabel), { target: { value: '1e999' } });
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    await waitFor(() => expect(alerts()).toEqual([OB.errorRatingRequired]));
  });

  it('«не знаю рейтинга» снимает требование рейтинга', async () => {
    
    const captured = captureOnboarding();
    const user = userEvent.setup();
    await openForm();

    
    await user.click(screen.getByRole('checkbox', { name: OB.noRating }));

    
    expect(screen.queryByLabelText(OB.ratingLabel)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: OB.budgetOptions.M30_45 }));
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    await waitFor(() => expect(captured.current).not.toBeNull());
    expect(captured.current).toEqual({ reportedRating: null, timeBudget: 'M30_45' });
  });
});

describe('Онбординг: отправка калибровки', () => {
  beforeEach(() => {
    useOnboardingStatusStore.setState({ completedUserIds: [] });
  });

  it('собирает payload из ответов и ведёт на главную', async () => {
    
    const captured = captureOnboarding();
    const user = userEvent.setup();
    await openForm();

    
    await user.type(screen.getByLabelText(OB.ratingLabel), '1500');
    await user.click(screen.getByRole('button', { name: OB.budgetOptions.M45_60 }));
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    await waitFor(() => expect(captured.current).not.toBeNull());
    expect(captured.current).toEqual({ reportedRating: 1500, timeBudget: 'M45_60' });

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.home.onboardingPinTitle)).not.toBeInTheDocument();
  });

  it('сбой сервера объясняется, форма не теряется', async () => {
    
    server.use(
      http.post('/api/v1/onboarding/free', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );
    const user = userEvent.setup();
    await openForm();
    await user.click(screen.getByRole('checkbox', { name: OB.noRating }));
    await user.click(screen.getByRole('button', { name: OB.budgetOptions.M30_45 }));

    
    await user.click(screen.getByRole('button', { name: OB.submit }));

    
    expect(await screen.findByText(STR.auth.errorGeneric)).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.onboardingFree);
    expect(screen.getByRole('button', { name: OB.submit })).toBeEnabled();
  });
});
