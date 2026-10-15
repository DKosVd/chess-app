import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { ProfileResponse, UpdateProfileRequest } from '@/api/profile';
import { ROUTES } from '@/routes';
import { setMixStrategy } from '@/mocks/state/puzzle-mix';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { appStorageKeys } from '@/test/storage';
import { STR } from '@/ui/strings';
import { useProfileStore } from '@/features/profile/hooks/profile-store';



const TITLE = STR.puzzles.mixStrategyTitle;
const WEAKEST = STR.puzzles.mixStrategyLabels.WEAKEST;
const ROUND_ROBIN = STR.puzzles.mixStrategyLabels.ROUND_ROBIN;


function mixStrategyChoice(): HTMLElement {
  return screen.getByRole('tablist', { name: TITLE });
}


function mixOption(label: string): HTMLElement {
  return within(mixStrategyChoice()).getByRole('tab', { name: label });
}


async function openHub(): Promise<void> {
  await renderApp(ROUTES.trainPuzzles);
  await screen.findByRole('heading', { name: STR.puzzles.title, level: 1 });
}


function captureProfilePatch(): UpdateProfileRequest[] {
  const captured: UpdateProfileRequest[] = [];
  server.use(
    http.put('/api/v1/profile', async ({ request }) => {
      const body = (await request.json()) as UpdateProfileRequest;
      captured.push(body);
      const profile = useProfileStore.getState().profile;
      if (!profile) throw new Error('Профиль не поднят: снимок нужен для ответа');
      if (body.puzzleMixStrategy) setMixStrategy(PERSONAS.lite.userId, body.puzzleMixStrategy);
      return HttpResponse.json({ ...profile, ...body });
    }),
  );
  return captured;
}

describe('Пазлы: стратегия микса', () => {
  it('показывает положение, которое стоит в профиле', async () => {
    
    setMixStrategy(PERSONAS.lite.userId, 'ROUND_ROBIN');

    
    await openHub();

    
    expect(mixOption(ROUND_ROBIN)).toHaveAttribute('aria-selected', 'true');
    expect(mixOption(WEAKEST)).toHaveAttribute('aria-selected', 'false');
    
    expect(screen.getByText(STR.puzzles.mixStrategyHint)).toBeInTheDocument();
  });

  it('выбор уходит одним полем в профиль и переживает перезагрузку', async () => {
    
    const user = userEvent.setup();
    const patch = captureProfilePatch();
    await openHub();
    expect(mixOption(WEAKEST)).toHaveAttribute('aria-selected', 'true');
    const storageBefore = appStorageKeys();

    
    await user.click(mixOption(ROUND_ROBIN));

    
    await waitFor(() => expect(patch).toEqual([{ puzzleMixStrategy: 'ROUND_ROBIN' }]));
    
    expect(await screen.findByText(STR.common.saved)).toHaveAttribute('role', 'status');
    
    expect(appStorageKeys()).toEqual(storageBefore);

    
    cleanup();
    useProfileStore.setState({ profile: null, status: 'loading' });
    await openHub();

    
    await waitFor(() => expect(mixOption(ROUND_ROBIN)).toHaveAttribute('aria-selected', 'true'));
  });

  it('сбой записи возвращает серверное значение и объявлен словами', async () => {
    
    
    server.use(
      http.put('/api/v1/profile', async () => {
        await delay(150);
        return new HttpResponse(null, { status: 500 });
      }),
    );
    const user = userEvent.setup();
    await openHub();

    
    await user.click(mixOption(ROUND_ROBIN));

    
    await waitFor(() => expect(mixOption(ROUND_ROBIN)).toHaveAttribute('aria-selected', 'true'));
    
    await waitFor(() => expect(mixOption(WEAKEST)).toHaveAttribute('aria-selected', 'true'));
    expect(await screen.findByText(STR.common.saveError)).toHaveAttribute('role', 'alert');
    expect(useProfileStore.getState().profile?.puzzleMixStrategy).toBe('WEAKEST');
  });

  it('без поля в профиле показывает умолчание контракта', async () => {
    
    await openHub();
    const profile = useProfileStore.getState().profile;
    if (!profile) throw new Error('Профиль не поднят');
    const withoutField = { ...profile } as Record<string, unknown>;
    delete withoutField.puzzleMixStrategy;

    
    act(() => useProfileStore.getState().setProfile(withoutField as unknown as ProfileResponse));

    
    expect(mixOption(WEAKEST)).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText(STR.common.saveError)).toBeNull();
  });
});
