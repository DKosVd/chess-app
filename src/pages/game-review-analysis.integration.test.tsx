import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import {
  gameReviewHref,
  HISTORY_LIMIT_PAID,
  reviewAnalysisHref,
} from '@/features/game-review/constants';
import { DEFAULT_DEPTH, DEPTH_VALUES, positionBudgetMs } from '@/features/game-review/utils/depth';
import { fill } from '@/lib/fill';
import { moveNames, waitForMoves } from '@/test/analysis';
import { hasPiece } from '@/test/board';
import { analysisGameOf, listAnalysisGames, saveAnalysisGame } from '@/mocks/state/analysis-games';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



const engine = vi.hoisted(() => ({
  analyzePosition: vi.fn(),
  isEngineSupported: vi.fn(() => true),
  engineThreads: vi.fn(() => 1),
  engineThreadChips: vi.fn(() => [1, 2, 4, 8]),
  subscribeEngineBuild: vi.fn(() => () => undefined),
  engineBuildSnapshot: vi.fn(() => 'lite-single'),
  selectEngineNet: vi.fn(),
  activeEngineBuild: vi.fn(() => ({
    id: 'lite-single',
    net: 'lite',
    url: '/engines/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  })),
}));

vi.mock('@/features/engine/utils/engine-client', () => ({
  analyzePosition: engine.analyzePosition,
  isEngineSupported: engine.isEngineSupported,
  engineThreads: engine.engineThreads,
  engineThreadChips: engine.engineThreadChips,
  subscribeEngineBuild: engine.subscribeEngineBuild,
  engineBuildSnapshot: engine.engineBuildSnapshot,
  selectEngineNet: engine.selectEngineNet,
  activeEngineBuild: engine.activeEngineBuild,
  EngineUnsupportedError: class EngineUnsupportedError extends Error {},
}));


function evaluation(cp: number, complete = true): EngineEval {
  return { score: { kind: 'cp', value: cp }, depth: 14, pv: [], lines: [], complete };
}


function scriptScores(scores: readonly number[]): void {
  let call = 0;
  engine.analyzePosition.mockImplementation(() => {
    const value = scores[Math.min(call, scores.length - 1)];
    call += 1;
    return { promise: Promise.resolve(evaluation(value)), cancel: vi.fn() };
  });
}


function scriptPartialScores(scores: readonly number[], incomplete: readonly number[]): void {
  let call = 0;
  engine.analyzePosition.mockImplementation(() => {
    const index = call;
    const value = scores[Math.min(call, scores.length - 1)];
    call += 1;
    return {
      promise: Promise.resolve(evaluation(value, !incomplete.includes(index))),
      cancel: vi.fn(),
    };
  });
}


async function pasteGame(pgn: string): Promise<void> {
  const field = await screen.findByLabelText(STR.gameReview.pgnLabel);
  fireEvent.change(field, { target: { value: pgn } });
}


async function confirmSetup(): Promise<void> {
  fireEvent.click(await screen.findByRole('button', { name: /^Начать/u }));
}


async function openGame(pgn: string): Promise<void> {
  await renderApp(gameReviewHref(pgn));
  await waitForMoves(STR.gameReview.movesTitle);
}


async function startRun(): Promise<void> {
  fireEvent.click(await screen.findByRole('button', { name: STR.gameReview.runCta }));
  fireEvent.click(await screen.findByRole('button', { name: /^Начать/u }));
}


async function expectMoves(...sans: readonly string[]): Promise<void> {
  await waitFor(() => {
    for (const san of sans) {
      expect(screen.getByRole('button', { name: new RegExp(`^${san}`, 'u') })).toBeInTheDocument();
    }
  });
}

const GAME = '1. e4 e5 2. Nf3 Nc6';

beforeEach(() => {
  engine.analyzePosition.mockReset();
  engine.isEngineSupported.mockReturnValue(true);
});

describe('Оценка игры: импорт партии', () => {
  it('вход — слой: под ним доска, в нём поле PGN и выбор глубины', async () => {
    
    await renderApp(ROUTES.gameReviewAnalysis);

    
    
    
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(DEPTH_VALUES.length);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    
    
    
    expect(document.querySelector('[data-play-panel]')).not.toBeNull();
    expect(hasPiece('e2')).toBe(true);
    
    expect(screen.queryByText(STR.board.turnWhite)).toBeNull();
    expect(screen.queryByRole('list', { name: STR.gameReview.movesTitle })).toBeNull();
    expect(screen.queryByRole('button', { name: STR.gameReview.runCta })).toBeNull();
  });

  it('подтверждение слоя грузит партию и сразу запускает разбор выбранной глубиной', async () => {
    
    scriptScores([0, 0, 0, 0, 0]);
    await renderApp(ROUTES.gameReviewAnalysis);

    
    await pasteGame(GAME);
    fireEvent.click(
      screen.getByRole('radio', { name: new RegExp(STR.gameReview.depth.level[4], 'u') }),
    );
    await confirmSetup();

    
    
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await waitForMoves(STR.gameReview.movesTitle)).toBeInTheDocument();
    await expectMoves('e4', 'e5', 'Nf3', 'Nc6');
    
    
    expect(await screen.findByText(/глубина 18/iu)).toBeInTheDocument();
    
    
    expect(screen.queryByText(STR.board.turnWhite)).toBeNull();
  });

  it('перематывает партию: клик по ходу ставит позицию на доску', async () => {
    
    await openGame(GAME);

    
    fireEvent.click(await screen.findByRole('button', { name: 'e4' }));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(hasPiece('e2')).toBe(false);
  });

  it('открывает партию из ссылки ?pgn= — без слоя входа', async () => {
    
    await openGame(GAME);

    
    
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyOther }));
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue(GAME);
  });

  it('не разобрался текст — ошибка в слое, слой открыт, доска на месте', async () => {
    
    await renderApp(ROUTES.gameReviewAnalysis);

    
    await pasteGame('1. e4 e5 2. e4');
    await confirmSetup();

    
    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue('1. e4 e5 2. e4');
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: STR.gameReview.runCta })).toBeNull();
  });

  it('слой можно закрыть: остаётся строка с кнопкой «Вставить партию»', async () => {
    
    await renderApp(ROUTES.gameReviewAnalysis);
    await screen.findByRole('dialog');

    
    fireEvent.click(screen.getByRole('button', { name: STR.common.close }));

    
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(STR.gameReview.partyEmpty)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyPaste }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('промах по затемнению слой не закрывает: вставленный PGN не теряется', async () => {
    
    await renderApp(ROUTES.gameReviewAnalysis);
    await screen.findByRole('dialog');
    await pasteGame(GAME);
    const overlay = document.querySelector('.bg-overlay');
    if (!overlay) throw new Error('Затемнения слоя нет');

    
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);
    fireEvent.pointerDown(document.body);

    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue(GAME);
  });

  it('опознаёт партию по заголовкам и оговаривает вариации', async () => {
    
    const pgn = [
      '[White "Лайт Игрок"]',
      '[Black "Сильный Игрок"]',
      '[Result "1-0"]',
      '',
      '1. e4 e5 2. Nf3 (2. Bc4 Nf6) 2... Nc6 1-0',
    ].join('\n');
    await openGame(pgn);

    
    expect(await screen.findByText('Лайт Игрок — Сильный Игрок · 1-0')).toBeInTheDocument();
    expect(screen.getByText(STR.gameReview.variationsDropped)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);

    
    const notice = screen.getByText(STR.gameReview.variationsDropped);
    const cta = screen.getByRole('button', { name: STR.gameReview.runCta });
    expect(notice.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  it('до разбора подсказки хода нет — нет и пустого блока', async () => {
    
    await openGame(GAME);

    
    expect(await waitForMoves(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.gameReview.hintTitle)).toBeNull();
  });

  it('сообщает, что в тексте несколько партий', async () => {
    
    const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';

    
    await openGame(multi);

    
    expect(await screen.findByText(STR.gameReview.multipleGames)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('неудачная загрузка не сбрасывает открытую партию', async () => {
    
    await openGame(GAME);

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyOther }));
    await pasteGame('1. e4 e5 2. e4');
    await confirmSetup();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue('1. e4 e5 2. e4');

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.depth.cancel }));

    
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    await waitFor(() => expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']));
    expect(screen.getByText('1. e4 e5 2. Nf3 Nc6')).toBeInTheDocument();
  });
});

describe('Оценка игры: прогон движка', () => {
  it('метит ходы, показывает точность и объясняет мотив показанного хода', async () => {
    
    scriptScores([0, 0, 300]);
    await openGame('1. e4 e5');

    
    await startRun();

    
    expect(await screen.findByText(STR.gameReview.accuracyTitle)).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();

    
    expect(
      screen.getByRole('columnheader', { name: STR.gameReview.accuracyWhite }),
    ).toBeInTheDocument();
    const blunderCells = within(
      screen.getByRole('row', { name: new RegExp(STR.classification.blunder, 'u') }),
    )
      .getAllByRole('cell')
      .map((cell) => cell.textContent);
    expect(blunderCells).toHaveLength(3);
    expect(blunderCells[0]).toBe('0');
    expect(blunderCells[1]).toContain(STR.classification.blunder);
    expect(blunderCells[2]).toBe('1');

    
    
    const greatCells = within(
      screen.getByRole('row', { name: new RegExp(STR.classification.great, 'u') }),
    )
      .getAllByRole('cell')
      .map((cell) => cell.textContent);
    expect(greatCells[0]).toBe('0');
    expect(greatCells[2]).toBe('0');
    
    
    
    expect(greatCells[1]).toContain(STR.classification.great);

    
    
    const movesList = await waitForMoves(STR.gameReview.movesTitle);
    const mark = await within(movesList).findByTitle(STR.classification.blunder);
    expect(mark).toHaveTextContent(STR.classificationShort.blunder);

    
    
    fireEvent.click(screen.getByRole('button', { name: /^e5/u }));
    expect(screen.getByText(STR.gameReview.hints.blunderShort)).toBeInTheDocument();

    
    const hint = screen.getByText(STR.gameReview.hints.blunderShort).closest('section');
    expect(hint).toHaveClass('border-label-blunder');

    
    const summary = screen.getByText(STR.gameReview.accuracyTitle).closest('section');
    expect(
      (hint as HTMLElement).compareDocumentPosition(summary as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);

    
    
    
    expect(within(hint as HTMLElement).getByText('+3.00')).toBeInTheDocument();
  });

  it('оценка хода стоит у самой фигуры на доске: значок метки и цифра', async () => {
    
    
    scriptScores([0, 0, 300]);
    await openGame('1. e4 e5');
    await startRun();
    await screen.findByText(STR.gameReview.accuracyTitle);

    
    expect(document.querySelector('[data-piece-badge]')).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: /^e5/u }));

    
    
    
    
    const badge = document.querySelector<HTMLElement>('[data-piece-badge]');
    expect(badge).not.toBeNull();
    expect(badge?.getAttribute('title')).toBe(STR.classification.blunder);
    expect(badge).toHaveTextContent(STR.classificationShort.blunder);
    expect(badge).toHaveTextContent('+3.00');
    
    
    expect(badge?.style.left).toBe('62.5%');
    expect(badge?.style.top).toBe('37.5%');
    
    
    expect(badge).toHaveAttribute('aria-hidden', 'true');

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
    await waitFor(() => expect(document.querySelector('[data-piece-badge]')).toBeNull());
  });

  it('недосчитанная позиция попадает в оговорку числом, а не молчанием', async () => {
    
    
    scriptPartialScores([0, 0, 0, 0, 0], [1]);
    await openGame(GAME);

    
    await startRun();

    
    expect(
      await screen.findByText(
        fill(STR.gameReview.runDropped, {
          count: '1',
          seconds: String(Math.round(positionBudgetMs(DEFAULT_DEPTH) / 1000)),
        }),
      ),
    ).toBeInTheDocument();
    
    expect(screen.getByText(STR.gameReview.accuracyTitle)).toBeInTheDocument();
  });

  it('полный прогон оговорки о непосчитанных позициях не показывает', async () => {
    
    scriptScores([0, 0, 0, 0, 0]);
    await openGame(GAME);

    
    await startRun();

    
    expect(await screen.findByText(STR.gameReview.accuracyTitle)).toBeInTheDocument();
    expect(screen.queryByText(/Позиций без оценки/u)).toBeNull();
  });

  it('остановка возвращает управление и честно говорит, сколько посчитано', async () => {
    
    engine.analyzePosition.mockImplementation(() => {
      let resolve: (evaluation: EngineEval) => void = () => undefined;
      const promise = new Promise<EngineEval>((next) => {
        resolve = next;
      });
      return { promise, cancel: () => resolve(evaluation(0, false)) };
    });
    await openGame('1. e4 e5');

    
    await startRun();
    expect(await screen.findByText(STR.gameReview.runStop)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.runStop }));

    
    expect(await screen.findByRole('button', { name: STR.gameReview.runCta })).toBeInTheDocument();
    expect(screen.getByText(/Оценка остановлена/u)).toBeInTheDocument();
  });

  it('при остановке точность предварительная, а непосчитанный ход говорит об этом словами', async () => {
    
    let call = 0;
    engine.analyzePosition.mockImplementation(() => {
      const index = call;
      call += 1;
      if (index < 2) return { promise: Promise.resolve(evaluation(0)), cancel: vi.fn() };
      let resolve: (value: EngineEval) => void = () => undefined;
      const promise = new Promise<EngineEval>((next) => {
        resolve = next;
      });
      return { promise, cancel: () => resolve(evaluation(0, false)) };
    });
    await openGame('1. e4 e5');

    
    await startRun();
    
    
    expect(await screen.findByText(/Ходов посчитано: 1 из 1/u)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.runStop }));

    
    expect(await screen.findByText(/Оценка остановлена/u)).toBeInTheDocument();
    expect(await screen.findByText(/итоги предварительные/u)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: /^e5/u }));
    expect(screen.getByText(STR.gameReview.hintMissing)).toBeInTheDocument();

    
    expect(screen.getByText(/итоги предварительные/u)).toBeInTheDocument();
  });

  it('загрузка другой партии обрывает начатый прогон', async () => {
    
    const cancel = vi.fn();
    engine.analyzePosition.mockImplementation(() => {
      let resolve: (value: EngineEval) => void = () => undefined;
      const promise = new Promise<EngineEval>((next) => {
        resolve = next;
      });
      cancel.mockImplementation(() => resolve(evaluation(0, false)));
      return { promise, cancel };
    });
    await openGame('1. e4 e5');
    await startRun();
    expect(await screen.findByText(STR.gameReview.runStop)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyOther }));
    await pasteGame(GAME);
    await confirmSetup();

    
    expect(cancel).toHaveBeenCalled();
    expect(await waitForMoves(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(await screen.findByText(STR.gameReview.runStop)).toBeInTheDocument();
  });

  it('сбой движка объясняется словами, а повтор не требует выбора глубины', async () => {
    
    engine.analyzePosition.mockImplementation(() => {
      throw new Error('движок упал');
    });
    await openGame('1. e4 e5');

    
    await startRun();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.runFailed);
    expect(screen.getByRole('button', { name: STR.gameReview.runOtherDepth })).toBeInTheDocument();

    
    scriptScores([0, 0, 0]);
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.runRetry }));

    
    expect(await screen.findByText(STR.gameReview.accuracyTitle)).toBeInTheDocument();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('без движка слой входа не даёт запустить разбор', async () => {
    
    engine.isEngineSupported.mockReturnValue(false);

    
    await renderApp(ROUTES.gameReviewAnalysis);

    
    
    expect(await screen.findByRole('dialog')).toHaveTextContent(STR.gameReview.runUnsupported);
    expect(screen.getByRole('button', { name: /^Начать/u })).toBeDisabled();
  });

  it('без движка панель говорит словами, что разбор не пойдёт', async () => {
    
    engine.isEngineSupported.mockReturnValue(false);

    
    await openGame('1. e4 e5');

    
    
    expect(screen.getByText(STR.gameReview.runUnsupported)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameReview.runCta })).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(moveNames()).toEqual(['e4', 'e5']);
  });
});

describe('Оценка игры: выбор глубины', () => {
  it('отмечает рекомендуемую глубину и повторяет выбор в подписи запуска', async () => {
    
    await renderApp(ROUTES.gameReviewAnalysis);

    
    const recommended = screen.getByRole('radio', {
      name: new RegExp(STR.gameReview.depth.level[2]),
    });
    expect(recommended).toBeChecked();
    expect(screen.getByRole('button', { name: /^Начать/u })).toHaveTextContent('14');

    
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(STR.gameReview.depth.level[4]) }));

    
    expect(screen.getByRole('button', { name: /^Начать/u })).toHaveTextContent('18');
  });

  it('ступени одного вида в обоих слоях: вход и «другая глубина»', async () => {
    
    await openGame(GAME);

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.runCta }));

    
    
    expect(await screen.findByRole('radio', { name: /Рекомендуемый/u })).toBeChecked();
    expect(screen.getAllByRole('radio')).toHaveLength(DEPTH_VALUES.length);
  });
});


describe('Оценка игры: сохранение разбора в историю', () => {
  it('готовый разбор сохраняется сам: аннотированный PGN и отчёт', async () => {
    
    scriptScores([20, 20, 20, 20, 20]);
    await openGame(GAME);

    
    await startRun();

    
    expect(await screen.findByText(STR.gameReview.saveSaved)).toBeInTheDocument();

    
    const saved = listAnalysisGames(PERSONAS.lite.userId);
    expect(saved).toHaveLength(1);
    const full = analysisGameOf(PERSONAS.lite.userId, saved[0].id);
    expect(full.pgn).toContain('[%eval');
    expect(full.analysis).toContain(STR.gameReview.report.mistakes);
  });

  it('сохранённый разбор открывается по id: ходы, отчёт и без слоя вставки PGN', async () => {
    
    const stored = saveAnalysisGame(
      PERSONAS.lite.userId,
      { pgn: GAME, analysis: 'Анализ партии: из истории' },
      HISTORY_LIMIT_PAID,
    );

    
    await renderApp(reviewAnalysisHref({ id: stored.id }));
    await waitForMoves(STR.gameReview.movesTitle);

    
    expect(await screen.findByText('Анализ партии: из истории')).toBeInTheDocument();
    expect(screen.queryByLabelText(STR.gameReview.pgnLabel)).toBeNull();
    
    expect(screen.queryByRole('button', { name: STR.gameReview.partyOther })).toBeNull();
  });

  it('несуществующий разбор — ошибка с повтором, а не пустая доска без слов', async () => {
    
    await renderApp(reviewAnalysisHref({ id: '00000000-0000-4000-8000-000000000000' }));

    
    expect(await screen.findByText(STR.gameReview.savedFailed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
  });
});
