import { HttpResponse, http } from 'msw';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { ROUTES } from '@/routes';
import { DEMO_BOTS } from '@/mocks/state/bots';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { bossHref, FIGHT_KEY, PLAYGROUND_HREF } from '@/features/playground/constants';
import { bossesOfBots, bossTiersOf } from '@/features/playground/utils/boss-profile';
import { useFightStore } from '@/features/playground/hooks/fight-store';




const BOTS = DEMO_BOTS;

const BOSSES = bossesOfBots(BOTS);


function bossCard(id: string): HTMLElement {
  const card = document.querySelector<HTMLElement>(`[data-boss="${id}"]`);
  if (!card) throw new Error(`Карточка бота ${id} не найдена`);
  return card;
}


async function openHub(): Promise<void> {
  await renderApp(ROUTES.playground, { as: 'lite' });
  await screen.findByRole('heading', { name: STR.playground.ladderTitle });
}

describe('Площадка: хаб', () => {
  it('открывается из меню и показывает всех боссов', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'free' });

    
    await user.click(await screen.findByRole('link', { name: STR.nav.playground }));

    
    await screen.findByRole('heading', { name: STR.playground.ladderTitle });
    expect(window.location.pathname).toBe(PLAYGROUND_HREF);
    expect(document.querySelectorAll('[data-boss]')).toHaveLength(BOTS.length);
  });

  it('с каждым боссом можно играть сразу: закрытых боссов нет', async () => {
    
    await openHub();

    
    for (const bot of BOTS) {
      const card = bossCard(bot.id);
      expect(card).toHaveAttribute('href', bossHref(bot.id));
      expect(within(card).getByText(bot.name)).toBeInTheDocument();
      if (bot.description) {
        expect(within(card).getByText(bot.description)).toBeInTheDocument();
      }
      expect(card).not.toHaveAttribute('aria-disabled', 'true');
    }
  });

  it('честно оговаривает примерность оценки сложности', async () => {
    
    await openHub();

    
    expect(screen.getByText(STR.playground.footnote)).toBeInTheDocument();
  });

  it('делит список полосами силы: подпись над своими боссами, порядок лестницы', async () => {
    
    const tiers = bossTiersOf(BOSSES);

    
    await openHub();

    
    for (const tier of tiers) {
      const section = document.querySelector<HTMLElement>(`[data-tier="${tier.key}"]`);
      expect(section).not.toBeNull();
      expect(within(section!).getByText(STR.playground.tiers[tier.key])).toBeInTheDocument();
      for (const boss of tier.bosses) {
        expect(within(section!).getByText(boss.name)).toBeInTheDocument();
      }
    }
  });

  it('идёт по полосам сверху вниз: от новичков к мега-боссу', async () => {
    
    await openHub();

    
    const keys = [...document.querySelectorAll('[data-tier]')].map((section) =>
      section.getAttribute('data-tier'),
    );
    const expected = ['novice', 'club', 'master', 'mega'].filter((key) =>
      bossTiersOf(BOSSES).some((tier) => tier.key === key),
    );
    expect(keys).toEqual(expected);
  });

  it('строка босса сжимается на узком экране: минимум колонки включается только с `sm`', async () => {
    
    await openHub();

    
    expect(bossCard(BOSSES[0]!.id).className).toContain('flex-wrap');
    expect(bossCard(BOSSES[0]!.id).querySelector('div.flex-1')?.className).toContain('sm:min-w-48');
  });

  it('строка босса называется словами: имя, сила и действие — без реплики в имени', async () => {
    
    const bot = BOTS[0]!;

    
    await openHub();

    
    const link = bossCard(bot.id);
    expect(link).toHaveAccessibleName(
      `${bot.name}, ${STR.playground.ratingLabel} ≈${bot.elo}, ${STR.playground.playCta}`,
    );
    expect(link).toHaveAccessibleDescription(bot.description ?? '');
    if (bot.description) {
      expect(link).not.toHaveAccessibleName(bot.description);
    }
  });

  it('чужой идентификатор в адресе боя — «такого бота нет», а не первый из списка', async () => {
    
    await renderApp(bossHref('b4000000-0000-4000-8000-00000000ffff'), { as: 'lite' });

    
    expect(await screen.findByText(STR.playground.unknownBoss)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.playground.toLadderCta })).toHaveAttribute(
      'href',
      PLAYGROUND_HREF,
    );
  });

  it('предлагает продолжить бой и ведёт к тому же боту', async () => {
    
    const boss = BOSSES[BOSSES.length - 1]!;
    useFightStore.setState({
      fight: { bossId: boss.id, fen: boss.fen, side: 'w', moves: ['e2e4', 'e7e5'], undone: false },
    });

    
    await openHub();

    
    expect(await screen.findByText(STR.playground.resumeTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.playground.resumeCta })).toHaveAttribute(
      'href',
      bossHref(boss.id),
    );
    
    const resume = screen.getByText(STR.playground.resumeTitle).closest('div')!;
    expect(within(resume).getByText(new RegExp(boss.name))).toBeInTheDocument();
  });

  it('«Начать заново» убирает партию из хранилища', async () => {
    
    const boss = BOSSES[0]!;
    useFightStore.setState({
      fight: { bossId: boss.id, fen: boss.fen, side: 'w', moves: ['e2e4'], undone: false },
    });
    await openHub();

    
    fireEvent.click(await screen.findByRole('button', { name: STR.playground.restartCta }));

    
    await waitFor(() =>
      expect(screen.queryByText(STR.playground.resumeTitle)).not.toBeInTheDocument(),
    );
    expect(localStorage.getItem(FIGHT_KEY)).toBeNull();
  });

  it('сбой списка назван словами и повторяется, а не пустой экран', async () => {
    
    server.use(http.get('/api/v1/catalog/bots', () => new HttpResponse(null, { status: 500 })));

    
    await renderApp(ROUTES.playground, { as: 'lite' });

    
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(STR.playground.rosterError);
    expect(
      within(alert.closest('div')!.parentElement!).getByRole('button', { name: STR.common.retry }),
    ).toBeInTheDocument();
  });

  it('пустой ростер — это ответ, а не пустая страница', async () => {
    
    server.use(http.get('/api/v1/catalog/bots', () => HttpResponse.json([])));

    
    await openHub();

    
    expect(screen.getByText(STR.playground.rosterEmpty)).toBeInTheDocument();
    expect(document.querySelectorAll('[data-boss]')).toHaveLength(0);
  });
});
