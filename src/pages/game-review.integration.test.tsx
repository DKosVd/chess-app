import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EngineEval } from '@/features/engine/engine-client';
import { gameReviewHref } from '@/features/game-review/constants';
import { DEFAULT_DEPTH, positionBudgetMs } from '@/features/game-review/depth';
import { fill } from '@/features/game-review/fill';
import { moveNames } from '@/test/analysis';
import { hasPiece } from '@/test/board';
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
    url: '/stockfish-worker/stockfish-19-lite-single.js',
    sizeMb: 1.7,
    threads: false,
  })),
}));

vi.mock('@/features/engine/engine-client', () => ({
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


async function pressAnalyze(pgn: string): Promise<void> {
  const field = await screen.findByLabelText(STR.gameReview.pgnLabel);
  fireEvent.change(field, { target: { value: pgn } });
  fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyAnalyze }));
}


async function loadGame(pgn: string): Promise<void> {
  await pressAnalyze(pgn);
  fireEvent.click(screen.getByRole('button', { name: STR.gameReview.depth.cancel }));
}


async function startRun(): Promise<void> {
  fireEvent.click(await screen.findByRole('button', { name: /^Начать/u }));
}

const GAME = '1. e4 e5 2. Nf3 Nc6';

beforeEach(() => {
  engine.analyzePosition.mockReset();
  engine.isEngineSupported.mockReturnValue(true);
});

describe('Оценка игры: импорт партии', () => {
  it('доска видна сразу, а текст партии ждёт в блоке «Партия»', async () => {
    
    await renderApp('/game-review');

    
    
    expect(await screen.findByText(STR.gameReview.partyTitle)).toBeInTheDocument();
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    
    expect(document.querySelector('[data-play-panel-width="wide"]')).not.toBeNull();
    expect(hasPiece('e2')).toBe(true);
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toBeInTheDocument();
    
    
    expect(screen.getByText(STR.gameReview.boardAwaiting)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnWhite)).toBeNull();
    expect(screen.queryByText(STR.gameReview.movesTitle)).toBeNull();
    expect(screen.queryByRole('button', { name: STR.gameReview.runCta })).toBeNull();
  });

  it('«Анализ» грузит партию и сразу открывает выбор глубины', async () => {
    
    await renderApp('/game-review');

    
    await pressAnalyze(GAME);

    
    expect(
      screen.getByRole('radio', { name: new RegExp(STR.gameReview.depth.level[2], 'u') }),
    ).toBeChecked();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.depth.cancel }));
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    expect(screen.queryByLabelText(STR.gameReview.pgnLabel)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyTitle }));
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue(GAME);
  });

  it('перематывает партию: клик по ходу ставит позицию на доску', async () => {
    
    await renderApp('/game-review');
    await loadGame(GAME);

    
    fireEvent.click(await screen.findByRole('button', { name: 'e4' }));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(hasPiece('e2')).toBe(false);
  });

  it('открывает партию из ссылки ?pgn=', async () => {
    
    await renderApp(gameReviewHref(GAME));

    
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyTitle }));
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue(GAME);
  });

  it('на битом PGN показывает ошибку, а доска остаётся на месте', async () => {
    
    await renderApp('/game-review');

    
    await pressAnalyze('1. e4 e5 2. e4');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('опознаёт партию по заголовкам и оговаривает вариации', async () => {
    
    const pgn = [
      '[White "Лайт Игрок"]',
      '[Black "Сильный Игрок"]',
      '[Result "1-0"]',
      '',
      '1. e4 e5 2. Nf3 (2. Bc4 Nf6) 2... Nc6 1-0',
    ].join('\n');
    await renderApp('/game-review');

    
    await loadGame(pgn);

    
    expect(await screen.findByText('Лайт Игрок — Сильный Игрок · 1-0')).toBeInTheDocument();
    expect(screen.getByText(STR.gameReview.variationsDropped)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);

    
    const notice = screen.getByText(STR.gameReview.variationsDropped);
    const cta = screen.getByRole('button', { name: STR.gameReview.runCta });
    expect(notice.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  it('до разбора подсказки хода нет — нет и пустого блока', async () => {
    
    await renderApp('/game-review');
    await loadGame(GAME);

    
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.gameReview.hintTitle)).toBeNull();
  });

  it('сообщает, что в тексте несколько партий', async () => {
    
    const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';
    await renderApp('/game-review');

    
    await loadGame(multi);

    
    expect(await screen.findByText(STR.gameReview.multipleGames)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('неудачная загрузка не сбрасывает открытую партию', async () => {
    
    await renderApp('/game-review');
    await loadGame(GAME);
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyTitle }));
    await pressAnalyze('1. e4 e5 2. e4');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
  });
});

describe('Оценка игры: прогон движка', () => {
  it('метит ходы, показывает точность и объясняет мотив показанного хода', async () => {
    
    scriptScores([0, 0, 300]);
    await renderApp('/game-review');
    await pressAnalyze('1. e4 e5');

    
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

    
    const mark = await screen.findByTitle(STR.classification.blunder);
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

    
    
    expect(screen.getByText('+3.00')).toBeInTheDocument();
  });

  it('недосчитанная позиция попадает в оговорку числом, а не молчанием', async () => {
    
    
    scriptPartialScores([0, 0, 0, 0, 0], [1]);
    await renderApp('/game-review');
    await pressAnalyze(GAME);

    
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
    await renderApp('/game-review');
    await pressAnalyze(GAME);

    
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
    await renderApp('/game-review');
    await pressAnalyze('1. e4 e5');

    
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
    await renderApp('/game-review');
    await pressAnalyze('1. e4 e5');

    
    await startRun();
    expect(await screen.findByText(/Посчитано 2 из 3/u)).toBeInTheDocument();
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
    await renderApp('/game-review');
    await pressAnalyze('1. e4 e5');
    await startRun();
    expect(await screen.findByText(STR.gameReview.runStop)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.partyTitle }));
    await pressAnalyze(GAME);
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.depth.cancel }));

    
    expect(cancel).toHaveBeenCalled();
    expect(screen.queryByText(STR.gameReview.runStop)).toBeNull();
    expect(await screen.findByRole('button', { name: STR.gameReview.runCta })).toBeInTheDocument();
  });

  it('сбой движка объясняется словами, а повтор не требует выбора глубины', async () => {
    
    engine.analyzePosition.mockImplementation(() => {
      throw new Error('движок упал');
    });
    await renderApp('/game-review');
    await pressAnalyze('1. e4 e5');

    
    await startRun();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.runFailed);
    expect(screen.getByRole('button', { name: STR.gameReview.runOtherDepth })).toBeInTheDocument();

    
    scriptScores([0, 0, 0]);
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.runRetry }));

    
    expect(await screen.findByText(STR.gameReview.accuracyTitle)).toBeInTheDocument();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('без движка разбор не запускается и это сказано словами', async () => {
    
    engine.isEngineSupported.mockReturnValue(false);
    await renderApp('/game-review');

    
    await pressAnalyze('1. e4 e5');

    
    
    expect(await screen.findByText(STR.gameReview.runUnsupported)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameReview.runCta })).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(moveNames()).toEqual(['e4', 'e5']);
  });
});

describe('Оценка игры: выбор глубины', () => {
  it('отмечает рекомендуемую глубину и повторяет выбор в подписи запуска', async () => {
    
    await renderApp('/game-review');
    await pressAnalyze(GAME);

    
    const recommended = screen.getByRole('radio', {
      name: new RegExp(STR.gameReview.depth.level[2]),
    });
    expect(recommended).toBeChecked();
    expect(screen.getByRole('button', { name: /^Начать/u })).toHaveTextContent('14');

    
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(STR.gameReview.depth.level[4]) }));

    
    expect(screen.getByRole('button', { name: /^Начать/u })).toHaveTextContent('18');
  });
});
