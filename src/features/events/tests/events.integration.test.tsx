import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render-app';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { eventHref, eventLevelHref } from '@/features/events/constants';

const playOutcome = vi.hoisted(() => vi.fn());
vi.mock('@/features/board/hooks/use-outcome-sound', () => ({
  useOutcomeSound: () => playOutcome,
}));


describe('События', () => {
  beforeEach(() => playOutcome.mockClear());

  it('список показывает активные, будущие и прошедшие события', async () => {
    await renderApp(ROUTES.events, { as: 'lite' });

    expect(
      await screen.findByRole('heading', { name: STR.events.title, level: 1 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: STR.events.activeTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: STR.events.upcomingTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: STR.events.historyTitle, level: 2 }),
    ).toBeInTheDocument();

    expect(screen.getByText('Затерянный город')).toBeInTheDocument();
    expect(screen.getByText('Ледяная крепость')).toBeInTheDocument();
    expect(screen.getByText('Архив пустыни')).toBeInTheDocument();
    expect(screen.getByText('Летний поход')).toBeInTheDocument();
  });

  it('активное событие открывает карту и награды', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.events, { as: 'lite' });

    await user.click(await screen.findByRole('link', { name: /Затерянный город/ }));

    expect(
      await screen.findByRole('heading', { name: 'Затерянный город', level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: STR.events.mapTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: STR.events.rewardsTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Уровень 8: Каменный зал/ })).toBeInTheDocument();
    expect(document.querySelector('[data-bot="true"]')).not.toBeNull();
    expect(screen.getByText('Набор «Руины»')).toBeInTheDocument();
  });

  it('платное событие у FREE видно, но его содержимое закрыто', async () => {
    await renderApp(eventHref('ice-fortress'), { as: 'free' });

    expect(
      await screen.findByRole('heading', { name: 'Ледяная крепость', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.access.paidGateTitle)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Уровень 1:/ })).toBeNull();
  });

  it('уровень открывает доску задачи', async () => {
    await renderApp(eventLevelHref('lost-city', 'lost-city-level-7'), { as: 'lite' });

    expect(
      await screen.findByRole('heading', { name: 'Мост через пропасть', level: 1 }),
    ).toBeInTheDocument();
    
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
  });

  it('бот-уровень открывает бой с ботом', async () => {
    await renderApp(eventLevelHref('lost-city', 'lost-city-level-8'), { as: 'lite' });

    expect(
      await screen.findByRole('heading', { name: 'Летний воевода', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.playground.startCta })).toBeInTheDocument();
  });

  it('уровень-задача показывает подсказку и решение из серверных ручек', async () => {
    const user = userEvent.setup();
    await renderApp(eventLevelHref('lost-city', 'lost-city-level-7'), { as: 'lite' });

    await screen.findByRole('heading', { name: 'Мост через пропасть', level: 1 });
    await user.click(screen.getByRole('button', { name: STR.events.hint }));
    expect(screen.getByText(STR.events.hintTitle)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: STR.events.showSolution }));
    expect(await screen.findByText(STR.events.solutionTitle)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.events.retry })).toBeInTheDocument();
    expect(playOutcome).toHaveBeenCalledWith('loss');
  });

  it('уровень-задача отправляет сыгранные ходы на проверку', async () => {
    const user = userEvent.setup();
    await renderApp(eventLevelHref('lost-city', 'lost-city-level-7'), { as: 'lite' });

    await screen.findByRole('heading', { name: 'Мост через пропасть', level: 1 });
    const square = (name: string) =>
      document.querySelector<HTMLElement>(`[data-square="${name}"]`) as HTMLElement;
    await user.click(square('e1'));
    await user.click(square('e8'));

    const check = screen.getByRole('button', { name: STR.events.check });
    expect(check).toBeEnabled();
    await user.click(check);
    expect(await screen.findByText(STR.events.solved)).toBeInTheDocument();
    expect(playOutcome).toHaveBeenCalledWith('win');
  });

  it('карточка истории ведёт в режим просмотра', async () => {
    const user = userEvent.setup();
    await renderApp(ROUTES.events, { as: 'lite' });

    const history = await screen.findByRole('heading', { name: STR.events.historyTitle, level: 2 });
    const section = history.closest('section');
    expect(section).not.toBeNull();
    await user.click(within(section as HTMLElement).getByRole('link', { name: /Летний поход/ }));

    expect(
      await screen.findByRole('heading', { name: 'Летний поход', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(`${STR.events.progress} 24 ${STR.events.of} 24`)).toBeInTheDocument();
  });
});
