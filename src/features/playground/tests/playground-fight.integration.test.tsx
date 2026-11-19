import { Chess } from 'chess.js';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/uci';
import { ROUTES } from '@/routes';
import { moveNames } from '@/test/analysis';
import { playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { bossHref, FIGHT_KEY } from '@/features/playground/constants';
import { HttpResponse, http } from 'msw';
import { server } from '@/test/setup-tests';
import { useFightStore } from '@/features/playground/hooks/fight-store';
import { DEMO_BOTS } from '@/mocks/state/bots';

const playOutcome = vi.hoisted(() => vi.fn());
vi.mock('@/features/board/hooks/use-outcome-sound', () => ({
  useOutcomeSound: () => playOutcome,
}));


const BOTS = DEMO_BOTS;
const BOT_0_ID = BOTS[0]!.id;
const BOT_1_ID = BOTS[1]!.id;
const BOT_8_ID = BOTS[8]!.id;

const BOT_ANY_ID = BOTS[3]!.id;

const START_FEN = BOTS[0]!.fen;



const engine = vi.hoisted(() => ({
  analyzePosition: vi.fn(),
  isEngineSupported: vi.fn(() => true),
}));

vi.mock('@/features/engine/utils/engine-client', () => ({
  analyzePosition: engine.analyzePosition,
  isEngineSupported: engine.isEngineSupported,
  EngineUnsupportedError: class EngineUnsupportedError extends Error {},
}));


function evaluationOf(uci: string | null): EngineEval {
  return {
    score: { kind: 'cp', value: 0 },
    depth: 12,
    pv: uci ? [uci] : [],
    lines: [],
    complete: true,
  };
}


function bossPlays(script: readonly string[] = [], score?: EngineEval['score']): void {
  let index = 0;
  engine.analyzePosition.mockImplementation(({ fen }: { fen: string }) => {
    const legal = new Chess(fen)
      .moves({ verbose: true })
      .map((move) => `${move.from}${move.to}${move.promotion ?? ''}`);
    const scripted = script[index];
    const takeScripted = scripted !== undefined && legal.includes(scripted);
    if (takeScripted) index += 1;
    const uci = takeScripted ? scripted : (legal[0] ?? null);
    const evaluation = evaluationOf(uci);
    return {
      promise: Promise.resolve(score === undefined ? evaluation : { ...evaluation, score }),
      cancel: () => undefined,
    };
  });
}


function bossFails(): void {
  engine.analyzePosition.mockImplementation(() => ({
    promise: Promise.reject(new Error('движок упал')),
    cancel: () => undefined,
  }));
}


async function startFight(): Promise<void> {
  await userEvent.click(await screen.findByRole('button', { name: STR.playground.startCta }));
}


async function playAndWaitForBoss(from: string, to: string, movesBefore: number): Promise<void> {
  await playMoveAndWait(from, to);
  await waitFor(() => expect(moveNames().length).toBe(movesBefore + 2), { timeout: 5000 });
}

describe('Площадка: бой с боссом', () => {
  beforeEach(() => {
    engine.analyzePosition.mockReset();
    engine.isEngineSupported.mockReturnValue(true);
    useFightStore.setState({ fight: null });
    playOutcome.mockClear();
    localStorage.clear();
  });

  it('портрет — картинка бота из каталога, а не нарисованное лицо', async () => {
    
    const avatar = 'https://media.example/bot-avatar.webp';
    
    
    const withAvatar = { ...BOTS[0]!, coverUrl: avatar, cover: null };
    server.use(
      http.get('/api/v1/catalog/bots', () => HttpResponse.json([withAvatar, ...BOTS.slice(1)])),
      http.get('/api/v1/catalog/bots/:id', () => HttpResponse.json(withAvatar)),
    );

    
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });

    
    const portrait = await waitFor(() => {
      const image = document.querySelector(`[data-portrait="${BOT_0_ID}"]`);
      if (!image) throw new Error('Портрет не отрисован');
      return image;
    });
    expect(portrait.tagName).toBe('IMG');
    expect(portrait.getAttribute('src')).toBe(avatar);
    expect(portrait.getAttribute('data-portrait-kind')).toBe('image');
  });

  it('начинается со вступления: сторону задаёт бот, а движок до старта не дёргается', async () => {
    
    bossPlays();

    
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });

    
    expect(await screen.findByText(STR.playground.startTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.playground.bossPlaysBlack)).toBeInTheDocument();
    expect(moveNames()).toHaveLength(0);
    expect(engine.analyzePosition).not.toHaveBeenCalled();
  });

  it('бот готов за любую сторону — сторону выбирает игрок', async () => {
    
    bossPlays();

    
    await renderApp(bossHref(BOT_ANY_ID), { as: 'lite' });

    
    expect(await screen.findByText(STR.playground.bossPlaysAny)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.playground.startCta })).not.toBeInTheDocument();
    expect(moveNames()).toHaveLength(0);

    
    await userEvent.click(screen.getByRole('button', { name: STR.playground.playBlackCta }));

    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalled());
    await waitFor(() => expect(moveNames()).toHaveLength(1), { timeout: 5000 });
  });

  it('часы боя: пресет бота на экране, время идёт у того, чей ход', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });

    
    expect(await screen.findByText(`${STR.playground.clockControl}: 10+5`)).toBeInTheDocument();
    const clocks = screen.getByRole('group', { name: STR.playground.clockAria });
    expect(within(clocks).getByText(STR.playground.clockWhite)).toBeInTheDocument();
    expect(within(clocks).getByText(STR.playground.clockBlack)).toBeInTheDocument();

    
    await startFight();

    
    expect(clocks).toHaveTextContent(`${STR.playground.clockWhite} · ${STR.playground.clockYou}`);

    
    await waitFor(() => expect(within(clocks).getByText(/^9:5\d$/)).toBeInTheDocument(), {
      timeout: 5000,
    });
  });

  it('бот играет свою сторону: если он белый, первый ход за ним', async () => {
    
    bossPlays();

    
    await renderApp(bossHref(BOT_1_ID), { as: 'lite' });
    expect(await screen.findByText(STR.playground.bossPlaysWhite)).toBeInTheDocument();
    await startFight();

    
    
    await waitFor(() => expect(engine.analyzePosition).toHaveBeenCalled());
    await waitFor(() => expect(moveNames()).toHaveLength(1), { timeout: 5000 });
  });

  it('босс ходит со своим профилем силы и партия сохраняется на устройстве', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playAndWaitForBoss('e2', 'e4', 0);

    
    expect(engine.analyzePosition).toHaveBeenCalledWith(
      expect.objectContaining({
        limit: { nodes: 50 },
        options: { 'Skill Level': 0 },
        multiPv: 1,
      }),
    );
    
    expect(moveNames()).toHaveLength(2);
    await waitFor(() => expect(useFightStore.getState().fight?.moves).toHaveLength(2));
    expect(localStorage.getItem(FIGHT_KEY)).toContain(BOT_0_ID);
  });

  it('мат игрока закрывает бой: вердикт, реплика босса и путь в разбор', async () => {
    
    bossPlays(['f7f6', 'g7g5']);
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playAndWaitForBoss('e2', 'e4', 0);
    await playAndWaitForBoss('d2', 'd4', 2);
    await playMoveAndWait('d1', 'h5');

    
    expect(await screen.findByText(STR.playground.winText)).toBeInTheDocument();
    expect(playOutcome).toHaveBeenCalledWith('win');
    expect(screen.getByText(STR.playground.reasonCheckmate)).toBeInTheDocument();
    expect(screen.getByText(STR.playground.replies.resign)).toBeInTheDocument();
    
    expect(screen.getByRole('link', { name: STR.playground.fightReviewCta })).toHaveAttribute(
      'href',
      expect.stringContaining('?pgn='),
    );
    
    expect(
      screen.getByRole('link', { name: new RegExp(STR.gameReview.openInReview, 'u') }),
    ).toHaveAttribute('href', expect.stringContaining(`${ROUTES.gameReviewAnalysis}?pgn=`));
    expect(screen.getByRole('link', { name: STR.playground.nextBossCta })).toHaveAttribute(
      'href',
      bossHref(BOT_1_ID),
    );
    
    const calls = engine.analyzePosition.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(engine.analyzePosition).toHaveBeenCalledTimes(calls);
  });

  it('перевес не заканчивает партию: босс не сдаётся по своей оценке', async () => {
    
    bossPlays([], { kind: 'cp', value: -900 });
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playAndWaitForBoss('e2', 'e4', 0);

    
    expect(screen.queryByText(STR.playground.winText)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.playground.againCta })).not.toBeInTheDocument();
  });

  it('ход назад выключен, пока не сделан свой ход, и объясняет почему', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    expect(screen.getByRole('button', { name: STR.playground.undoCta })).toBeDisabled();
    expect(screen.getByText(STR.playground.undoNothing)).toBeInTheDocument();

    
    await playAndWaitForBoss('e2', 'e4', 0);

    
    expect(screen.getByRole('button', { name: STR.playground.undoCta })).toBeEnabled();
    expect(screen.getByText(STR.playground.undoHint)).toBeInTheDocument();
  });

  it('ход назад откатывает пару ходов и тратится один раз', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();
    await playAndWaitForBoss('e2', 'e4', 0);
    expect(moveNames()).toHaveLength(2);

    
    await userEvent.click(screen.getByRole('button', { name: STR.playground.undoCta }));

    
    await waitFor(() => expect(moveNames()).toHaveLength(0));
    expect(useFightStore.getState().fight?.undone).toBe(true);
    expect(screen.getByText(STR.playground.undoUsed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.playground.undoCta })).toBeDisabled();
  });

  it('сдача закрывает бой и «Ещё раз» начинает заново', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await userEvent.click(screen.getByRole('button', { name: STR.playground.surrenderCta }));
    await userEvent.click(screen.getByRole('button', { name: STR.playground.surrenderConfirm }));

    
    expect(await screen.findByText(STR.playground.surrenderText)).toBeInTheDocument();
    expect(playOutcome).toHaveBeenCalledWith('loss');

    
    await userEvent.click(screen.getByRole('button', { name: STR.playground.againCta }));

    
    expect(await screen.findByText(STR.playground.startTitle)).toBeInTheDocument();
    expect(moveNames()).toHaveLength(0);
    expect(useFightStore.getState().fight).toBeNull();
  });

  it('мега-босс играет на глубине 22 без права на ход назад', async () => {
    
    bossPlays();
    await renderApp(bossHref(BOT_8_ID), { as: 'lite' });
    await startFight();

    
    await playAndWaitForBoss('e2', 'e4', 0);

    
    expect(engine.analyzePosition).toHaveBeenCalledWith(
      expect.objectContaining({ limit: { depth: 22, movetime: 15_000 } }),
    );
    const [options] = engine.analyzePosition.mock.calls[0] as [{ options?: unknown }];
    expect(options.options).toBeUndefined();
    
    expect(screen.getByText(STR.playground.megaNoUndo)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.playground.undoCta })).toBeDisabled();
  });

  it('сбой движка виден в бою и повторяется кнопкой', async () => {
    
    bossFails();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playMoveAndWait('e2', 'e4');

    
    expect(await screen.findByText(STR.playground.engineError)).toBeInTheDocument();
    const calls = engine.analyzePosition.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: STR.common.retry }));
    await waitFor(() => expect(engine.analyzePosition.mock.calls.length).toBeGreaterThan(calls));
  });

  it('без поддержки движка играть не предлагаем: говорим словами', async () => {
    
    engine.isEngineSupported.mockReturnValue(false);
    bossPlays();
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playMoveAndWait('e2', 'e4');

    
    expect(await screen.findByText(STR.playground.engineUnsupported)).toBeInTheDocument();
    expect(engine.analyzePosition).not.toHaveBeenCalled();
  });

  it('живой регион объявляет фазу боя, а глубина поиска остаётся вне него', async () => {
    
    engine.analyzePosition.mockImplementation(({ fen }: { fen: string }) => {
      const legal = new Chess(fen).moves({ verbose: true });
      const uci = legal[0] ? `${legal[0].from}${legal[0].to}` : null;
      return {
        promise: new Promise<EngineEval>((resolve) =>
          setTimeout(() => resolve(evaluationOf(uci)), 40),
        ),
        cancel: () => undefined,
      };
    });
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });
    await startFight();

    
    await playMoveAndWait('e2', 'e4');

    
    const status = (await screen.findByText(new RegExp(`^${STR.playground.thinking}`))).closest(
      '[role="status"]',
    );
    expect(status).toHaveTextContent(STR.playground.thinking);

    
    
    expect(
      within(status as HTMLElement).getByText(new RegExp(STR.playground.thinkingDepth)),
    ).toHaveAttribute('aria-hidden', 'true');
  });

  it('неоконченная партия продолжается с того же места и той же стороной', async () => {
    
    useFightStore.setState({
      fight: {
        bossId: BOT_0_ID,
        fen: START_FEN,
        side: 'b',
        moves: ['e2e4', 'e7e5'],
        undone: false,
      },
    });
    bossPlays();

    
    await renderApp(bossHref(BOT_0_ID), { as: 'lite' });

    
    expect(screen.queryByText(STR.playground.startTitle)).toBeNull();
    
    const resumed = new Chess(START_FEN);
    resumed.move('e4');
    resumed.move('e5');
    await waitFor(() =>
      expect(engine.analyzePosition).toHaveBeenCalledWith(
        expect.objectContaining({ fen: resumed.fen() }),
      ),
    );

    
    await waitFor(() => expect(moveNames()).toHaveLength(3), { timeout: 5000 });
  });
});
