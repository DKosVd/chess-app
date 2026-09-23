import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOSSES, type BossId } from './boss-profile';
import { bossHref, FIGHT_KEY } from './constants';
import { useFightStore, type FightSnapshot } from './fight-store';



const TITLE = STR.playground.title;
const RESUME_CTA = STR.playground.resumeCta;
const RESTART_CTA = STR.playground.restartCta;


function bossCard(bossId: BossId): HTMLElement {
  const card = document.querySelector<HTMLElement>(`[data-boss="${bossId}"]`);
  if (!card) throw new Error(`Карточка босса ${bossId} не найдена`);
  return card;
}


const FIGHT: FightSnapshot = {
  bossId: 'cyclop-22',
  side: 'w',
  moves: ['e2e4', 'e7e5'],
  undone: false,
};

describe('Площадка: список боссов', () => {
  beforeEach(() => {
    useFightStore.setState({ fight: null });
    localStorage.clear();
  });

  it('открывается из меню и показывает всех боссов', async () => {
    
    await renderApp(ROUTES.home, { as: 'free' });

    
    await userEvent.click(screen.getByRole('link', { name: STR.nav.playground }));

    
    expect(await screen.findByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-boss]')).toHaveLength(BOSSES.length);
  });

  it('с каждым боссом можно играть сразу: закрытых боссов нет', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    for (const boss of BOSSES) {
      const card = bossCard(boss.id);
      expect(card).toHaveAttribute('href', bossHref(boss.id));
      expect(within(card).getByText(STR.playground.bosses[boss.id].name)).toBeInTheDocument();
      
      expect(within(card).getByText(STR.playground.bosses[boss.id].challenge)).toBeInTheDocument();
      expect(within(card).getByText(STR.playground.playCta)).toBeInTheDocument();
    }
  });

  it('честно оговаривает примерность оценки сложности', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    expect(screen.getByText(STR.playground.footnote)).toBeInTheDocument();
  });

  it('адрес с опечаткой не начинает бой, а уводит к списку', async () => {
    
    await renderApp(bossHref('gosha-gambit-net'), { as: 'lite' });

    
    expect(await screen.findByText(STR.playground.unknownBoss)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.playground.toLadderCta })).toBeInTheDocument();
  });
});

describe('Площадка: неоконченная партия', () => {
  beforeEach(() => {
    useFightStore.setState({ fight: null });
    localStorage.clear();
  });

  it('предлагает продолжить бой и ведёт к тому же боссу', async () => {
    
    useFightStore.setState({ fight: FIGHT });

    
    await renderApp(ROUTES.playground, { as: 'lite' });

    
    expect(await screen.findByText(STR.playground.resumeTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: RESUME_CTA })).toHaveAttribute(
      'href',
      bossHref('cyclop-22'),
    );
  });

  it('«Начать заново» убирает партию из хранилища', async () => {
    
    useFightStore.setState({ fight: FIGHT });
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByText(STR.playground.resumeTitle);

    
    await userEvent.click(screen.getByRole('button', { name: RESTART_CTA }));

    
    expect(screen.queryByText(STR.playground.resumeTitle)).toBeNull();
    expect(useFightStore.getState().fight).toBeNull();
    expect(localStorage.getItem(FIGHT_KEY)).toBeNull();
  });

  it('без неоконченной партии блока «продолжить» нет вовсе', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    expect(screen.queryByText(STR.playground.resumeTitle)).toBeNull();
  });
});
