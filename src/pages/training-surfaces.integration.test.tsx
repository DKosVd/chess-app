import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { nestedCards } from '@/test/nested-cards';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Тренинг: хабы и цена действия', () => {
  it('витрина дриллов называет страницу заголовком первого уровня', async () => {
    
    await renderApp(ROUTES.trainDrills);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.drills.title }),
    ).toBeInTheDocument();
  });

  it('витрина дриллов не ставит карточку в карточку', async () => {
    
    await renderApp(ROUTES.trainDrills);
    await screen.findByRole('heading', { level: 1, name: STR.drills.title });

    
    
    expect(nestedCards()).toEqual([]);
  });

  it('витрина пазлов называет страницу заголовком первого уровня', async () => {
    
    await renderApp(ROUTES.trainPuzzles);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.puzzles.title }),
    ).toBeInTheDocument();
  });

  it('прогон пазла говорит цену показа решения до самой кнопки', async () => {
    
    await renderApp('/puzzles/mix');

    
    
    const notice = await screen.findByText(STR.puzzles.revealPrice);
    const reveal = screen.getByRole('button', { name: STR.taskActions.reveal });
    expect(notice.compareDocumentPosition(reveal) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
