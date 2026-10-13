import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { BOSSES, bossTiers, type BossId } from '@/features/playground/utils/boss-profile';
import { bossHref, FIGHT_KEY } from '@/features/playground/constants';
import { useFightStore, type FightSnapshot } from '@/features/playground/hooks/fight-store';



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

  it('делит список полосами силы: подпись над своими боссами, порядок лестницы', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    const tiers = bossTiers();
    expect(tiers.length).toBeGreaterThan(1);
    for (const tier of tiers) {
      const section = document.querySelector<HTMLElement>(`[data-tier="${tier.key}"]`);
      expect(section).not.toBeNull();
      expect(
        within(section!).getByRole('heading', {
          name: STR.playground.tiers[tier.key],
          level: 3,
        }),
      );
      for (const boss of tier.bosses) {
        expect(within(section!).getByText(STR.playground.bosses[boss.id].name)).toBeInTheDocument();
      }
    }
  });

  it('идёт по полосам сверху вниз: от новичков к мега-боссу', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    const order = [...document.querySelectorAll('[data-tier]')].map(
      (section) => (section as HTMLElement).dataset.tier,
    );
    expect(order).toEqual(['novice', 'club', 'master', 'mega']);
  });

  it('строка босса сжимается на узком экране: минимум колонки включается только с `sm`', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    
    const textColumn = bossCard(BOSSES[0]!.id).children[1] as HTMLElement;
    expect(textColumn).toHaveClass('min-w-0', 'flex-1');
    expect(textColumn.className).not.toMatch(/(^|\s)min-w-48(\s|$)/);
    expect(textColumn).toHaveClass('sm:min-w-48');
  });

  it('строка босса называется словами: имя, сила и действие — без реплики в имени', async () => {
    
    await renderApp(ROUTES.playground, { as: 'lite' });
    await screen.findByRole('heading', { name: TITLE });

    
    const boss = BOSSES[0]!;
    const link = screen.getByRole('link', {
      name: `${STR.playground.bosses[boss.id].name}, ${STR.playground.ratingLabel} ≈400, ${STR.playground.playCta}`,
    });
    expect(link).toHaveAttribute('href', bossHref(boss.id));
    const describedBy = link.getAttribute('aria-describedby');
    expect(describedBy).toBe(`${boss.id}-taunt`);
    expect(document.getElementById(describedBy!)).toHaveTextContent(
      STR.playground.bosses[boss.id].challenge,
    );
    expect(link).not.toHaveAccessibleName(STR.playground.bosses[boss.id].challenge);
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
