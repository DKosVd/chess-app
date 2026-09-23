import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOSSES, type BossId } from './boss-profile';
import { PLAYGROUND_KEY, bossHref } from './constants';
import { emptyProgress, readStoredProgress, usePlaygroundStore } from './progress-store';



const TITLE = STR.playground.title;
const RESET_CTA = STR.playground.resetCta;
const RESET_CONFIRM = STR.playground.resetConfirm;
const RESUME_CTA = STR.playground.resumeCta;
const RESTART_CTA = STR.playground.restartCta;


function bossCard(bossId: BossId): HTMLElement {
  const card = document.querySelector<HTMLElement>(`[data-boss="${bossId}"]`);
  if (!card) throw new Error(`Карточка босса ${bossId} не найдена`);
  return card;
}


function withWin(bossId: BossId, undone = false): void {
  usePlaygroundStore
    .getState()
    .recordFight(bossId, { kind: 'win', reason: 'checkmate' }, undone, '2026-09-23');
}

describe('Площадка: хаб лестницы', () => {
  beforeEach(() => {
    usePlaygroundStore.setState({ progress: emptyProgress() });
    localStorage.clear();
  });

  it('открывается из меню и показывает всю лестницу', async () => {
    
    await renderApp(ROUTES.home, { as: 'free' });

    
    await userEvent.click(screen.getByRole('link', { name: STR.nav.playground }));

    
    expect(await screen.findByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-boss]')).toHaveLength(BOSSES.length);
  });

  it('открыт только первый босс: у закрытых — замок вместо кнопки', async () => {
    
    await renderApp(ROUTES.playground, { as: 'free' });
    await screen.findByRole('heading', { name: TITLE });

    
    const first = bossCard('gosha-gambit');
    expect(first.dataset.state).toBe('open');
    expect(within(first).getByRole('link')).toHaveAttribute('href', bossHref('gosha-gambit'));

    
    const second = bossCard('baba-zina');
    expect(second.dataset.state).toBe('locked');
    expect(within(second).queryByRole('link')).toBeNull();
    
    expect(within(second).getByText(STR.playground.bosses['baba-zina'].name)).toBeInTheDocument();
  });

  it('победа открывает следующего и показывает счёт против босса', async () => {
    
    withWin('gosha-gambit');

    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    const first = bossCard('gosha-gambit');
    expect(first.dataset.state).toBe('defeated');
    expect(within(first).getByText(STR.playground.statusDefeated)).toBeInTheDocument();
    expect(within(first).getByText('1 / 0 / 0')).toBeInTheDocument();
    expect(within(first).getByText(STR.playground.rematchCta)).toBeInTheDocument();

    const second = bossCard('baba-zina');
    expect(second.dataset.state).toBe('open');
    expect(within(second).getByRole('link')).toHaveAttribute('href', bossHref('baba-zina'));
  });

  it('победа с ходом назад помечена на карточке', async () => {
    
    withWin('gosha-gambit', true);

    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    expect(
      within(bossCard('gosha-gambit')).getByText(STR.playground.undoneMark),
    ).toBeInTheDocument();
  });

  it('прогресс не уезжает «через голову»: победа над третьим второго не открывает', async () => {
    
    withWin('uncle-pat');

    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    expect(bossCard('uncle-pat').dataset.state).toBe('defeated');
    expect(bossCard('baba-zina').dataset.state).toBe('locked');
  });

  it('сброс прогресса спрашивает подтверждение и возвращает пустую лестницу', async () => {
    
    withWin('gosha-gambit');
    withWin('baba-zina');
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });
    expect(bossCard('baba-zina').dataset.state).toBe('defeated');

    
    await userEvent.click(screen.getByRole('button', { name: RESET_CTA }));

    
    expect(bossCard('baba-zina').dataset.state).toBe('defeated');
    await userEvent.click(screen.getByRole('button', { name: RESET_CONFIRM }));

    
    await waitFor(() => expect(bossCard('baba-zina').dataset.state).toBe('locked'));
    expect(bossCard('gosha-gambit').dataset.state).toBe('open');
    expect(readStoredProgress().records).toEqual({});
  });

  it('отмена сброса ничего не трогает', async () => {
    
    withWin('gosha-gambit');
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    await userEvent.click(screen.getByRole('button', { name: RESET_CTA }));
    await userEvent.click(screen.getByRole('button', { name: STR.playground.resetCancel }));

    
    expect(bossCard('gosha-gambit').dataset.state).toBe('defeated');
  });

  it('незаконченный бой предлагается продолжить, а «Начать заново» его убирает', async () => {
    
    usePlaygroundStore.setState({
      progress: {
        ...emptyProgress(),
        fight: { bossId: 'cyclop-22', side: 'w', moves: ['e2e4', 'e7e5'], undone: false },
      },
    });

    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByText(STR.playground.resumeTitle);

    
    expect(screen.getByRole('link', { name: RESUME_CTA })).toHaveAttribute(
      'href',
      bossHref('cyclop-22'),
    );

    
    await userEvent.click(screen.getByRole('button', { name: RESTART_CTA }));

    
    await waitFor(() => expect(screen.queryByText(STR.playground.resumeTitle)).toBeNull());
    expect(readStoredProgress().fight).toBeNull();
    expect(localStorage.getItem(PLAYGROUND_KEY)).not.toContain('cyclop-22');
  });
});
