import { act, fireEvent, screen } from '@testing-library/react';
import { Chess } from 'chess.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { GUESS_BEAT_MS, drillRunHref } from './constants';


vi.mock('@/features/engine/engine-client', () => ({
  isEngineSupported: () => true,
  
  engineThreads: () => 1,
  engineThreadChips: () => [1, 2, 4, 8],
  subscribeEngineBuild: () => () => undefined,
  engineBuildSnapshot: () => 'lite-single',
  activeEngineBuild: () => ({
    id: 'lite-single',
    net: 'lite',
    url: '/stockfish-worker/stockfish-19-lite-single.js',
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

afterEach(() => {
  vi.useRealTimers();
});

describe('Дриллы: GUESS — ходы мастера', () => {
  it('играет партию по линии, считает счётчики и отправляет итог', async () => {
    
    const moves = movesOf(guessPgn(), 'w');
    const lastMove = moves[moves.length - 1];
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);

    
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
  });

  it('«К следующей партии» без ходов не показывает нулевой итог, а берёт следующую', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));

    
    expect(await screen.findByText(/Карпов/)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessFinished)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessSummaryTitle)).not.toBeInTheDocument();
  });

  it('закрытие партии во время анализа не теряет сделанный ход', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);
    const first = movesOf(guessPgn(), 'w')[0];

    
    vi.useFakeTimers();
    playMove(first);
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
    vi.useRealTimers();

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(counterText(STR.drills.guessMovesPlayed)).toContain('1');
  });

  it('у неполной партии не показывает оценку силы, а объясняет почему', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);

    
    vi.useFakeTimers();
    playMove(movesOf(guessPgn(), 'w')[0]);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GUESS_BEAT_MS * 2);
    });
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessSummaryTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.drills.guessRatingTitle)).not.toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessRatingSkipped)).toBeInTheDocument();
  });

  it('«К следующей партии» после доигранной партии открывает следующую', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));

    
    expect(await screen.findByText(/Каспаров/)).toBeInTheDocument();
  });
});
