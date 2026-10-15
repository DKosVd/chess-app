import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { UpdateProfileRequest } from '@/api/profile';
import { ROUTES } from '@/routes';
import { setMixStrategy } from '@/mocks/state/puzzle-mix';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { useProfileStore } from '@/features/profile/hooks/profile-store';



const MIX_ENTRY = 'mix';
const WEAKEST_ENTRY = 'mixWeakest';
const ENDGAME_ENTRY = 'endgame';


function entryCard(id: string): HTMLElement {
  const card = document.querySelector<HTMLElement>(`[data-entry="${id}"]`);
  if (!card) throw new Error(`Карточка входа «${id}» не найдена`);
  return card;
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

describe('Пазлы: выбор микса карточкой', () => {
  it('три входа: оба микса ведут в один прогон, эндшпиль — в свой', async () => {
    
    await openHub();

    
    expect(entryCard(MIX_ENTRY)).toHaveAttribute('href', '/puzzles/mix');
    expect(entryCard(MIX_ENTRY)).toHaveTextContent(STR.puzzles.mixEntries.roundRobin.label);
    expect(entryCard(WEAKEST_ENTRY)).toHaveAttribute('href', '/puzzles/mix');
    expect(entryCard(WEAKEST_ENTRY)).toHaveTextContent(STR.puzzles.mixEntries.weakest.label);
    
    expect(entryCard(MIX_ENTRY)).toHaveTextContent(STR.puzzles.mixEntries.roundRobin.hint);
    expect(entryCard(WEAKEST_ENTRY)).toHaveTextContent(STR.puzzles.mixEntries.weakest.hint);
    expect(entryCard(ENDGAME_ENTRY)).toHaveAttribute('href', '/puzzles/endgame');
  });

  it('«Микс» включает микс по кругу и уводит в прогон', async () => {
    
    const user = userEvent.setup();
    const patch = captureProfilePatch();
    await openHub();

    
    await user.click(entryCard(MIX_ENTRY));

    
    await waitFor(() => expect(patch).toEqual([{ puzzleMixStrategy: 'ROUND_ROBIN' }]));
    expect(useProfileStore.getState().profile?.puzzleMixStrategy).toBe('ROUND_ROBIN');
    
    expect(window.location.pathname).toBe('/puzzles/mix');
  });

  it('«Микс по слабейшей теме» после «по кругу» включает слабейшую', async () => {
    
    setMixStrategy(PERSONAS.lite.userId, 'ROUND_ROBIN');
    const user = userEvent.setup();
    const patch = captureProfilePatch();
    await openHub();

    
    await user.click(entryCard(WEAKEST_ENTRY));

    
    await waitFor(() => expect(patch).toEqual([{ puzzleMixStrategy: 'WEAKEST' }]));
    expect(window.location.pathname).toBe('/puzzles/mix');
  });

  it('та же стратегия уже стоит — лишнего запроса нет, прогон открывается', async () => {
    
    const user = userEvent.setup();
    const patch = captureProfilePatch();
    await openHub();

    
    await user.click(entryCard(WEAKEST_ENTRY));

    
    expect(patch).toEqual([]);
    expect(window.location.pathname).toBe('/puzzles/mix');
  });

  it('сбой записи не уводит в микс, которого не будет, и объявлен словами', async () => {
    
    server.use(http.put('/api/v1/profile', () => new HttpResponse(null, { status: 500 })));
    const user = userEvent.setup();
    await openHub();

    
    await user.click(entryCard(MIX_ENTRY));

    
    expect(await screen.findByText(STR.puzzles.mixSwitchFailed)).toHaveAttribute('role', 'alert');
    expect(window.location.pathname).toBe(ROUTES.trainPuzzles);
  });

  it('эндшпиль — обычный вход: профиль не трогает', async () => {
    
    const user = userEvent.setup();
    const patch = captureProfilePatch();
    await openHub();

    
    await user.click(entryCard(ENDGAME_ENTRY));

    
    expect(patch).toEqual([]);
    expect(window.location.pathname).toBe('/puzzles/endgame');
  });
});
