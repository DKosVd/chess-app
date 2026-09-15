import { act, fireEvent, screen } from '@testing-library/react';
import { Chess } from 'chess.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { GUESS_BEAT_MS, drillRunHref } from './constants';


vi.mock('@/features/engine/engine-client', () => ({
  isEngineSupported: () => true,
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

  it('«К следующей партии» под доской закрывает текущую и засчитывает её пройденной', async () => {
    
    await renderApp(drillRunHref('GUESS', 'single'));
    await screen.findByText(STR.drills.guessHint);

    
    fireEvent.click(screen.getByRole('button', { name: STR.drills.guessNextGame }));

    
    expect(await screen.findByText(STR.drills.guessFinished)).toBeInTheDocument();
    expect(await screen.findByText(STR.drills.guessSubmitted)).toBeInTheDocument();
    expect(screen.getByText(STR.drills.guessSummaryTitle)).toBeInTheDocument();
  });
});
