import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Chess } from 'chess.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { DEMO_DRILLS, DEMO_GUESS_COMMENT } from '@/mocks/data/drills';
import { drillStats } from '@/mocks/state/drills';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';
import { DRILL_PGN_PARAM } from '@/api/drills';
import { buildGuessLine } from '@/features/drills/utils/guess-moves';
import { GUESS_BEAT_MS, DRILL_MODE_QUERY_PARAM, drillRunHref } from '@/features/drills/constants';


vi.mock('@/features/engine/utils/engine-client', () => ({
  isEngineSupported: () => true,
  
  engineThreads: () => 1,
  engineThreadChips: () => [1, 2, 4, 8],
  subscribeEngineBuild: () => () => undefined,
  engineBuildSnapshot: () => 'lite-single',
  activeEngineBuild: () => ({
    id: 'lite-single',
    net: 'lite',
    url: '/engines/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  }),
  analyzePosition: () => ({
    promise: Promise.resolve({
      score: { kind: 'cp', value: 0 },
      
      depth: 18,
      pv: [],
      lines: [],
      complete: true,
    }),
    cancel: () => undefined,
  }),
}));


function guessPgn(): string {
  const item = DEMO_DRILLS.find((drill) => drill.kind === 'GUESS');
  if (!item?.pgn) throw new Error('В сидах моков нет GUESS-партии');
  return item.pgn;
}


function guessReady() {
  return screen.findByText(new RegExp(STR.drills.guessProgress));
}

interface SquareMove {
  from: string;
  to: string;
}


function movesOf(pgn: string, color: 'w' | 'b'): SquareMove[] {
  const game = new Chess();
  game.loadPgn(pgn);
  return game
    .history({ verbose: true })
    .filter((move) => move.color === color)
    .map((move) => ({ from: move.from, to: move.to }));
}

function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}

function playMove(move: SquareMove) {
  clickSquare(move.from);
  clickSquare(move.to);
}


async function playMovesOnFakeTimers(moves: readonly SquareMove[]) {
  for (const move of moves) {
    playMove(move);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
  }
}


function counterText(label: string): string {
  const term = screen.getByText(label);
  const card = term.closest('div');
  if (!card) throw new Error(`Счётчик «${label}» не найден`);
  return card.textContent ?? '';
}


function pieceOn(square: string): boolean {
  return document.querySelector(`[data-square="${square}"] [data-piece]`) !== null;
}


function boardLayer(): HTMLElement {
  const layer = document.querySelector('[data-board]')?.firstElementChild;
  if (!(layer instanceof HTMLElement)) throw new Error('Внутреннего слоя доски нет');
  return layer;
}


function squareLayer(square: string): HTMLElement {
  const cell = document.querySelector(`[data-square="${square}"]`);
  const layers = cell?.querySelectorAll(':scope > div');
  const layer = layers?.[layers.length - 1];
  if (!(layer instanceof HTMLElement)) throw new Error(`Слоя стилей нет на клетке ${square}`);
  return layer;
}

afterEach(() => {
  vi.useRealTimers();
});


const OTHER_WHITE_MOVES: SquareMove[] = [
  { from: 'd2', to: 'd4' },
  { from: 'g1', to: 'f3' },
  { from: 'c2', to: 'c4' },
];

describe('Дриллы: GUESS — ходы мастера', () => {
  it('игровой режим без каркаса: ни меню, ни полосы, но есть возврат', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    
    
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.shell.menu })).toBeNull();

    
    
    
    const back = document.querySelector<HTMLElement>('[data-play-back]');
    expect(back).not.toBeNull();
    expect(within(back as HTMLElement).getByRole('button')).toHaveAccessibleName();
  });

  it('позиция из FEN — активная в панели ходов, и прогон начинается с неё', async () => {
    
    const plies = buildGuessLine(guessPgn());
    const startIndex = 15;
    const startFen = plies[startIndex]?.fen as string;
    const beforeSan = plies[startIndex - 1]?.san as string;

    
    await renderApp(drillRunHref('GUESS', 'single', { fen: startFen }));
    await guessReady();

    
    
    const current = document.querySelector('[aria-current="step"]');
    expect(current?.textContent).toContain(beforeSan);
    
    const first = document.querySelector('[data-square]');
    expect(first?.getAttribute('data-square')).toBe('h1');
  });

  it('доска стоит стороной игрока из фильтра: угадываем Капабланку — он снизу', async () => {
    
    
    await renderApp(drillRunHref('GUESS', 'single', { player: 'Капабланка, Хосе Рауль' }));
    await guessReady();

    
    const first = document.querySelector('[data-square]');
    expect(first?.getAttribute('data-square')).toBe('h1');
    expect(pieceOn('a8')).toBe(true);
  });

  it('партия-источник стоит слева от доски своей ячейкой, а панель держит действия', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    
    
    const left = document.querySelector<HTMLElement>('[data-play-back]');
    const meta = document.querySelector<HTMLElement>('[data-play-board-meta]');
    expect(left).not.toBeNull();
    expect(meta).not.toBeNull();
    expect(left).not.toContainElement(screen.getByText(/Алехин, Александр/));
    expect(meta).toContainElement(screen.getByText(/Алехин, Александр/));
    expect(meta?.querySelector('[data-player="white"]')).not.toBeNull();
    expect(meta?.querySelector('[data-player="black"]')).not.toBeNull();
    expect(meta).toContainElement(screen.getByText(/Ruy Lopez/));
    
    
    expect(meta).toHaveClass('order-last', 'lg:order-none');

    
    
    const panel = document.querySelector<HTMLElement>('[data-play-panel]');
    expect(panel).not.toContainElement(screen.getByText(/Алехин, Александр/));
  });

  it('действия партии и подсказки стоят справа от доски, а не под ней', async () => {
    
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    const panel = document.querySelector<HTMLElement>('[data-play-panel]');
    const boardCell = document.querySelector<HTMLElement>('[data-play-board]');
    expect(panel).not.toBeNull();
    expect(boardCell).not.toBeNull();
    const next = screen.getByRole('button', { name: STR.drills.guessFinish });

    
    expect(panel).toContainElement(next);
    expect(panel).toContainElement(screen.getByText(new RegExp(STR.drills.guessProgress)));

    
    expect(boardCell?.querySelector('[data-board]')).not.toBeNull();
    expect(boardCell).not.toContainElement(next);
  });

  it('не повторяет в панели сторону игрока и правило сравнения', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    
    
    
    
    expect(screen.queryByText(/Вы играете/)).not.toBeInTheDocument();
    expect(screen.queryByText(/сравниваем с движком/)).not.toBeInTheDocument();
  });

  it('плашка хода стоит над ходами, а кнопка партии — под ними и янтарная', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    vi.useFakeTimers();
    playMove(movesOf(guessPgn(), 'w')[0]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2 + BOARD_ANIMATION_MS + 20);
    });
    vi.useRealTimers();

    
    
    
    const plate = screen.getByText(STR.drills.guessMatch);
    const list = document.querySelector<HTMLElement>('[data-move-list]');
    expect(list).not.toBeNull();
    expect(plate.compareDocumentPosition(list as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    
    
    
    
    
    const plateBox = plate.closest('div') as HTMLElement;
    expect(within(plateBox).queryByText(STR.drills.guessMasterMove)).toBeNull();
    expect(within(plateBox).queryByText(STR.drills.guessLastMoveTitle)).toBeNull();
    expect(plate.className).not.toMatch(/\bborder\b|\bbg-|\brounded-/u);

    
    
    const finish = screen.getByRole('button', { name: STR.drills.guessFinish });
    expect((list as Node).compareDocumentPosition(finish)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(finish).toHaveClass('bg-caution-soft', 'text-caution-text', 'border-caution-edge');
  });

  it('счёт прогона стоит в ряду перемотки, а не строкой под списком', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    
    
    const counter = screen.getByText(new RegExp(`^${STR.drills.guessProgress}: \\d+ / \\d+$`, 'u'));
    const nav = counter.parentElement as HTMLElement;
    expect(nav).not.toBeNull();
    expect(within(nav).getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: STR.gameHistory.prevMove })).toBeInTheDocument();
  });

  it('фазу называет строка ожидания, а плашка — только помечает предыдущий ход', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();
    const moves = movesOf(guessPgn(), 'w');

    
    vi.useFakeTimers();
    playMove(moves[0]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 3 + BOARD_ANIMATION_MS + 20);
    });
    expect(screen.getByText(STR.drills.guessMatch)).toBeInTheDocument();
    playMove(moves[1]);

    
    
    expect(screen.getByText(STR.drills.guessPreviousMove)).toBeInTheDocument();
    expect(screen.getAllByText(STR.drills.guessAnalyzing)).toHaveLength(1);
    vi.useRealTimers();
  });

  it('играет партию по линии, считает счётчики и отправляет итог', async () => {
    
    const moves = movesOf(guessPgn(), 'w');
    const lastMove = moves[moves.length - 1];
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    vi.useFakeTimers();
    await playMovesOnFakeTimers(moves.slice(0, -1));
    vi.useRealTimers();
    playMove(lastMove);

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(await screen.findByText(STR.drills.guessSubmitted)).toBeInTheDocument();

    
    expect(counterText(STR.drills.guessMovesPlayed)).toContain(String(moves.length));
    expect(counterText(STR.drills.guessSameMoves)).toContain(String(moves.length));

    
    expect(screen.getByText(STR.drills.guessSummaryTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessRatingTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessMovesTitle)).toBeInTheDocument();

    
    
    
    const below = document.querySelector<HTMLElement>('[data-play-board-below]');
    expect(below).not.toBeNull();
    expect(below).toContainElement(screen.getByText(STR.drills.guessFinished));
    expect(below).toContainElement(screen.getByText(STR.drills.guessSummaryTitle));
    expect(below).toContainElement(screen.getByText(STR.drills.guessMovesTitle));
    expect(document.querySelector<HTMLElement>('[data-play-board]')).not.toContainElement(
      screen.getByText(STR.drills.guessSummaryTitle),
    );
    
    const panel = document.querySelector<HTMLElement>('[data-play-panel]');
    expect(panel).not.toBeNull();
    expect(panel).toContainElement(screen.getByText(STR.drills.guessSubmitted));
    expect(panel).not.toContainElement(screen.getByText(STR.drills.guessSummaryTitle));
  });

  it('неверный ход откатывается назад, а ход мастера приходит следующим кадром', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();
    const first = movesOf(guessPgn(), 'w')[0];
    const wrong = OTHER_WHITE_MOVES.find(
      (move) => move.from !== first.from || move.to !== first.to,
    );
    if (!wrong) throw new Error('Нет неверного хода для проверки');

    
    vi.useFakeTimers();
    boardLayer().dataset.probe = 'партия';
    playMove(wrong);

    
    await act(async () => {
      await vi.advanceTimersByTimeAsync(BOARD_ANIMATION_MS + 20);
    });

    
    expect(pieceOn(wrong.to)).toBe(true);

    
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS);
    });

    
    expect(boardLayer().dataset.probe).toBe('партия');
    
    
    expect(pieceOn(first.to)).toBe(false);
    
    expect(screen.getByText(STR.drills.guessShowing)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessAnalyzing)).not.toBeInTheDocument();

    
    await act(async () => {
      await vi.advanceTimersByTimeAsync(BOARD_ANIMATION_MS + 20);
    });

    
    expect(pieceOn(wrong.from)).toBe(true);
    expect(pieceOn(wrong.to)).toBe(false);

    
    
    
    fireEvent.click(document.querySelector('[data-square="d2"]') as HTMLElement);
    expect(squareLayer('d2').getAttribute('style') ?? '').not.toContain('background-color');
    expect(squareLayer('d4').getAttribute('style') ?? '').not.toContain('background');

    
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS + BOARD_ANIMATION_MS + 20);
    });

    
    expect(pieceOn(first.to)).toBe(true);
    vi.useRealTimers();

    
    
    
    const plate = screen.getByText(STR.drills.guessLastMoveTitle).closest('p');
    expect(plate).not.toBeNull();
    expect(within(plate as HTMLElement).getByText(STR.drills.guessMasterMove)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessMatch)).toBeNull();
  });

  it('«К следующей партии» без ходов не показывает нулевой итог, а берёт следующую', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    
    expect(screen.queryByText(STR.drills.guessSkipPrice)).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessFinish }));

    
    expect(await screen.findByText(/Карпов/)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessFinished)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessSummaryTitle)).not.toBeInTheDocument();
    
    expect(drillStats(PERSONAS.lite.userId).find((item) => item.kind === 'GUESS')?.attempted).toBe(
      0,
    );
  });

  it('закрытие партии во время анализа не теряет сделанный ход', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();
    const first = movesOf(guessPgn(), 'w')[0];

    
    vi.useFakeTimers();
    playMove(first);
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessFinish }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
    vi.useRealTimers();

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(counterText(STR.drills.guessMovesPlayed)).toContain('1');
  });

  it('у неполной партии не показывает оценку силы, а объясняет почему', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    vi.useFakeTimers();
    playMove(movesOf(guessPgn(), 'w')[0]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessFinish }));

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessSummaryTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessRatingTitle)).not.toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessRatingSkipped)).toBeInTheDocument();
  });

  it('материал PGN партии показывает только у закрытой партии: текст в списке и разметку на доске', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();
    const first = movesOf(guessPgn(), 'w')[0];

    
    expect(screen.queryByText(DEMO_GUESS_COMMENT)).not.toBeInTheDocument();
    expect(document.querySelector('[data-board] svg path[stroke]')).toBeNull();
    expect(document.querySelector('[data-square="b5"] div[style*="radial-gradient"]')).toBeNull();

    
    vi.useFakeTimers();
    playMove(first);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessFinish }));

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    const note = (await screen.findByText(DEMO_GUESS_COMMENT)).closest('[data-move-note]');
    if (!note) throw new Error('Заметка комментария не найдена в списке ходов');

    
    
    
    
    expect(document.querySelector('[data-board] svg path[stroke]')).not.toBeNull();
    expect(
      document.querySelector('[data-square="d5"] div[style*="radial-gradient"]'),
    ).not.toBeNull();
  });

  it('вход в раздел открывает настройку над сценой, как у витрины', async () => {
    
    await renderApp(ROUTES.trainMasterMoves);

    
    expect(await guessReady()).toBeInTheDocument();
    expect(document.querySelector('[data-board]')).not.toBeNull();

    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: STR.drills.start })).toBeInTheDocument();
  });

  it('адрес прогона открывает партию сразу, без слоя настройки', async () => {
    
    await renderApp(`${ROUTES.trainMasterMoves}?${DRILL_MODE_QUERY_PARAM}=single`);

    
    expect(await guessReady()).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    
    
    
    expect(screen.queryByRole('button', { name: STR.drills.setupTitle })).toBeNull();
    expect(screen.getByRole('button', { name: STR.drills.back })).toBeInTheDocument();
  });

  it('после доигранной партии кнопка ведёт к следующей, а не запирает в итоге', async () => {
    
    const moves = movesOf(guessPgn(), 'w');
    const lastMove = moves[moves.length - 1];
    await renderApp(drillRunHref('GUESS', 'single'));
    await guessReady();

    
    vi.useFakeTimers();
    await playMovesOnFakeTimers(moves.slice(0, -1));
    vi.useRealTimers();
    playMove(lastMove);
    await screen.findByText(STR.drills.guessSubmitted);

    
    
    
    
    
    
    await waitFor(() =>
      expect(
        drillStats(PERSONAS.lite.userId).find((entry) => entry.kind === 'GUESS')?.attempted,
      ).toBe(1),
    );
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));

    
    expect(await screen.findByText(/Карпов/)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessFinished)).not.toBeInTheDocument();
  });

  it('выход из прогона выпускает из игры, а не открывает слой настройки снова', async () => {
    
    await renderApp(`${ROUTES.trainMasterMoves}?${DRILL_MODE_QUERY_PARAM}=single`);
    await guessReady();

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.back }));

    
    
    
    expect(await screen.findByRole('complementary')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.pathname).not.toBe(ROUTES.trainMasterMoves);
  });

  it('выход из обычного прогона по-прежнему ведёт в витрину «Практики»', async () => {
    
    await renderApp(drillRunHref('QUIET', 'single'));
    await screen.findByText(STR.drills.kindHints.QUIET);

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.backToHub }));

    
    expect(window.location.pathname).toBe(ROUTES.trainDrills);
  });
});

describe('Дриллы: GUESS по своей партии', () => {
  
  const OWN_GAME = `[Event "Своя партия"]
[White "Алехин, Александр"]
[Black "Капабланка, Хосе Рауль"]
[Result "1-0"]
[ECO "C90"]
[WhiteElo "2600"]
[BlackElo "2550"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 *`;

  
  function ownRunHref(color: 'w' | 'b' = 'w'): string {
    return `${ROUTES.trainMasterMoves}?${DRILL_MODE_QUERY_PARAM}=single&color=${color}&${DRILL_PGN_PARAM}=${encodeURIComponent(OWN_GAME)}`;
  }

  it('прогон идёт по своей партии и не запрашивает пул мастеров', async () => {
    
    const requests = watchRequests(['/drills/guess/next']);

    
    await renderApp(ownRunHref());
    await guessReady();

    
    
    expect(await screen.findByText(/Алехин, Александр/)).toBeInTheDocument();
    expect(screen.getByText(/1 \/ 5/)).toBeInTheDocument();
    expect(requests.seen).toEqual([]);
    requests.stop();
  });

  it('за чёрных окно начинается со второго полухода: первый ход играет мастер', async () => {
    
    await renderApp(ownRunHref('b'));
    await guessReady();

    
    
    expect(screen.getByText(/1 \/ 5/)).toBeInTheDocument();
    
    expect(document.querySelector('[data-square="e4"] [data-piece]')).not.toBeNull();
    expect(document.querySelector('[data-square="e2"] [data-piece]')).toBeNull();
  });

  it('неразобранная партия в ссылке — объяснение вместо доски и выход в настройку', async () => {
    
    await renderApp(
      `${ROUTES.trainMasterMoves}?${DRILL_MODE_QUERY_PARAM}=single&${DRILL_PGN_PARAM}=${encodeURIComponent('не партия')}`,
    );

    
    
    expect(await screen.findByText(STR.drills.customGame.errors.illegalMove)).toBeInTheDocument();
    expect(document.querySelector('[data-board]')).toBeNull();
    expect(screen.getByRole('link', { name: STR.drills.setupTitle })).toHaveAttribute(
      'href',
      ROUTES.trainMasterMoves,
    );
  });

  it('итог своей партии — локальный: отправки нет, а кнопка ведёт заново', async () => {
    
    const moves = movesOf(OWN_GAME, 'w');
    const requests = watchRequests(['/drills/custom-pgn']);
    await renderApp(ownRunHref());
    await guessReady();

    
    vi.useFakeTimers();
    await playMovesOnFakeTimers(moves.slice(0, -1));
    vi.useRealTimers();
    playMove(moves[moves.length - 1]);

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessRatingTitle)).toBeInTheDocument();

    
    
    expect(screen.getByText(STR.drills.guessCustomNote)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessSubmitted)).not.toBeInTheDocument();
    expect(requests.seen).toEqual([]);
    requests.stop();

    
    expect(screen.getByRole('button', { name: STR.drills.guessRestart })).toBeInTheDocument();
  });
});
