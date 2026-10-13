import { useEffect, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Position } from '@/api/session';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import type { Side } from '@/features/board/utils/chess-utils';
import { HINT } from '@/features/board/constants';
import { clickSquare, hasPiece } from '@/test/board';
import { STR } from '@/ui/strings';
import { PositionBoardBody } from '@/features/session/components/position-player';



const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PGN = `[SetUp "1"]\n[FEN "${FEN}"]\n\n1. e4 (1. d4 {ферзевая структура} d5) 1... e5 2. Nf3 *`;


const MARKUP_PGN = `[SetUp "1"]\n[FEN "${FEN}"]\n\n1. e4 { [%cal Ge2e4] [%csl Gd4] } 1... e5 2. Nf3 *`;

const MARKUP_POSITION: Position = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-000000000003',
  pgn: MARKUP_PGN,
  fen: FEN,
  sideToMove: 'w',
  topic: 'Разметка',
  editorialRating: 1200,
  questionTitle: 'Найди ход с разметкой',
  status: 'PUBLISHED',
};

const POSITION: Position = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-000000000002',
  pgn: PGN,
  fen: FEN,
  sideToMove: 'w',
  topic: 'Альтернативы',
  editorialRating: 1200,
  questionTitle: 'Найди основную линию',
  status: 'PUBLISHED',
};

afterEach(cleanup);


type EnginePanel = (view: {
  fen: string;
  turn: Side;
  onArrows: (arrows: BoardArrow[]) => void;
}) => ReactNode;


function ArrowPanel({ onArrows }: { onArrows: (arrows: BoardArrow[]) => void }) {
  useEffect(() => {
    onArrows([{ startSquare: 'd2', endSquare: 'd4', color: '#f59e0b' }]);
    return () => onArrows([]);
  }, [onArrows]);
  return <p>Панель анализа</p>;
}


function renderBoard(enginePanel?: EnginePanel, position: Position = POSITION): void {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <PositionBoardBody
        header={null}
        position={position}
        onAttempt={vi.fn()}
        allowEngine={false}
        
        warnAlternatives
        {...(enginePanel ? { enginePanel } : {})}
        exit={{ label: 'К списку', onExit: vi.fn() }}
      />
    </QueryClientProvider>,
  );
}

describe('Задачи дня: альтернатива на доске', () => {
  it('подсказка словами показывает тему задачи — из шапки её убрали', async () => {
    
    const user = userEvent.setup();
    renderBoard();
    expect(screen.queryByText(POSITION.topic)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.session.hintWords }));

    
    expect(await screen.findByText(POSITION.topic)).toBeInTheDocument();
  });

  it('ход в альтернативу объявлен оранжевым, а не ошибкой', async () => {
    
    renderBoard();

    
    clickSquare('d2');
    clickSquare('d4');

    
    expect(await screen.findByText(STR.session.alternativeText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.wrongText)).not.toBeInTheDocument();

    
    await waitFor(() => expect(hasPiece('d4')).toBe(true));

    
    
    await waitFor(() => expect(hasPiece('d4')).toBe(false), { timeout: 3000 });
    expect(screen.queryByText(STR.session.alternativeText)).not.toBeInTheDocument();
  });

  it('подсветка фигуры заливает свою клетку — контрастным тоном, а не светлым', async () => {
    
    const user = userEvent.setup();
    renderBoard();

    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));

    
    
    const cell = document.querySelector<HTMLElement>('[data-square="e2"] div');
    expect(cell).not.toBeNull();
    expect(cell).toHaveStyle({ backgroundColor: HINT.piece });
  });

  it('до решения список не показывает ни веток, ни текстов PGN', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(screen.queryByText('d4')).not.toBeInTheDocument();
    expect(screen.queryByText('ферзевая структура')).not.toBeInTheDocument();
  });

  it('после решения видны ветки и тексты, а клик по ходу ветки ставит её позицию', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');
    
    await waitFor(() => expect(hasPiece('e5')).toBe(true));
    clickSquare('g1');
    clickSquare('f3');
    await screen.findByText(STR.session.solvedText);

    
    expect(await screen.findByText('ферзевая структура')).toBeInTheDocument();

    
    const branch = await screen.findByRole('button', { name: 'd4' });
    branch.click();

    
    await waitFor(() => expect(hasPiece('d4')).toBe(true));
    expect(screen.getByText(STR.session.historyViewing)).toBeInTheDocument();
  });

  it('линии панели анализа рисуются стрелками — но только у закрытой задачи', async () => {
    
    renderBoard(({ onArrows }) => <ArrowPanel onArrows={onArrows} />);

    
    clickSquare('e2');
    clickSquare('e4');
    await waitFor(() => expect(hasPiece('e4')).toBe(true));

    
    expect(document.querySelector('[data-arrow]')).toBeNull();

    
    await waitFor(() => expect(hasPiece('e5')).toBe(true));
    clickSquare('g1');
    clickSquare('f3');
    await screen.findByText(STR.session.solvedText);

    
    await waitFor(() => expect(document.querySelector('[data-arrow="d2-d4"]')).not.toBeNull());
  });

  it('«Анализировать» несёт PGN задачи, показанную позицию и сторону решения', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');
    await waitFor(() => expect(hasPiece('e5')).toBe(true));
    clickSquare('g1');
    clickSquare('f3');
    await screen.findByText(STR.session.solvedText);

    
    
    const href = screen
      .getByRole('link', { name: STR.analysisBoard.openInAnalysis })
      .getAttribute('href');
    const params = new URLSearchParams(new URL(href ?? '', 'http://x').search);
    expect(params.get('pgn')).toBeTruthy();
    expect(params.get('fen')).toContain('b KQkq');
    expect(params.get('orientation')).toBe('white');
  });

  it('разметка PGN рисуется на доске: стрелка и клетка из комментария', async () => {
    
    const user = userEvent.setup();
    renderBoard(undefined, MARKUP_POSITION);

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).toBeNull();

    
    clickSquare('e2');
    clickSquare('e4');
    await waitFor(() => expect(hasPiece('e5')).toBe(true));
    clickSquare('g1');
    clickSquare('f3');
    await screen.findByText(STR.session.solvedText);

    
    await user.click(screen.getByRole('button', { name: 'e4' }));

    
    await waitFor(() => expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull());

    
    
    const circle = await waitFor(() => {
      const layer = document.querySelector<HTMLElement>('[data-square="d4"] > div');
      expect(layer?.getAttribute('style')).toContain('radial-gradient');
      return layer;
    });
    expect(circle?.getAttribute('style')).not.toContain('background-color');
  });

  it('основная линия по-прежнему принимается как ход решения', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(screen.queryByText(STR.session.alternativeText)).not.toBeInTheDocument();
  });
});
