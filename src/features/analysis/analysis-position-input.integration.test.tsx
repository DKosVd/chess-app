import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { currentMove, moveNames } from '@/test/analysis';
import { pieceCount, playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { ANALYSIS_START_FEN } from './constants';




const SIMPLE_FEN = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';


function fenAfter(moves: readonly string[]): string {
  const chess = new Chess();
  for (const san of moves) chess.move(san);
  return chess.fen();
}


function expandPosition() {
  const toggle = screen.getByRole('button', { name: STR.analysisBoard.positionTitle });
  if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
}

async function openAnalysis() {
  await renderApp('/analysis');
  await screen.findByText(STR.analysisBoard.movesEmpty);
  expandPosition();
}


function typeFen(value: string) {
  const field = screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder);
  fireEvent.change(field, { target: { value } });
  return field;
}


function typePgn(value: string) {
  const field = screen.getByPlaceholderText(STR.analysisBoard.pgnPlaceholder);
  fireEvent.change(field, { target: { value } });
  return field;
}


function loadFen() {
  fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.loadFen }));
}

function loadPgn() {
  fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.loadPgn }));
}


function errorText(): string | null {
  return screen.queryByRole('alert')?.textContent?.trim() ?? null;
}

describe('Анализ: ввод FEN', () => {
  it('блок «Позиция» свёрнут по умолчанию и раскрывается по клику', async () => {
    
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesEmpty);

    
    const toggle = screen.getByRole('button', { name: STR.analysisBoard.positionTitle });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByPlaceholderText(STR.analysisBoard.fenPlaceholder)).not.toBeInTheDocument();

    
    fireEvent.click(toggle);

    
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder)).toBeInTheDocument();
  });

  it('пустое поле объясняется, а не молчит', async () => {
    
    await openAnalysis();
    typeFen('');

    
    loadFen();

    
    expect(errorText()).toBe(STR.analysisBoard.emptyInput);
  });

  it('битый FEN не попадает на доску', async () => {
    
    await openAnalysis();
    typeFen('не fen');

    
    loadFen();

    
    expect(errorText()).toBe(STR.analysisBoard.invalidFen);
    expect(pieceCount()).toBe(32);
  });

  it('валидный FEN ставит позицию и нормализует поле', async () => {
    
    await openAnalysis();
    const field = typeFen(SIMPLE_FEN);

    
    loadFen();

    
    expect(errorText()).toBeNull();
    await waitFor(() => expect(pieceCount()).toBe(3));
    expect((field as HTMLInputElement).value).toBe(SIMPLE_FEN);
  });

  it('«Стартовая позиция» возвращает доску, а поля — к зеркалу разбора', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5');
    loadPgn();
    await screen.findByRole('button', { name: 'e4' });

    
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.startPosition }));

    
    expect(await screen.findByText(STR.analysisBoard.movesEmpty)).toBeInTheDocument();
    expect(pieceCount()).toBe(32);
    expect(errorText()).toBeNull();
    expect(screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder)).toHaveValue(
      ANALYSIS_START_FEN,
    );
    expect(screen.getByPlaceholderText(STR.analysisBoard.pgnPlaceholder)).toHaveValue('');
  });

  it('«Открыть в редакторе» ведёт в редактор с показанной позицией', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5');
    loadPgn();
    await screen.findByRole('button', { name: 'e4' });

    
    const link = screen.getByRole('link', { name: STR.analysisBoard.openInEditor });
    const href = new URL(link.getAttribute('href') ?? '', window.location.origin);

    
    expect(link).toHaveAttribute('target', '_blank');
    expect(href.pathname).toBe(ROUTES.editor);
    const field = screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder);
    expect(href.searchParams.get('fen')).toBe((field as HTMLInputElement).value);
  });
});

describe('Анализ: поля — зеркало разбора', () => {
  it('ход на доске обновляет и FEN, и PGN', async () => {
    
    await openAnalysis();
    const fenField = screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder);
    expect(fenField).toHaveValue(ANALYSIS_START_FEN);
    expect(screen.getByPlaceholderText(STR.analysisBoard.pgnPlaceholder)).toHaveValue('');

    
    await playMoveAndWait('e2', 'e4');

    
    expect(fenField).toHaveValue(fenAfter(['e4']));
    expect(screen.getByPlaceholderText(STR.analysisBoard.pgnPlaceholder)).toHaveValue('1. e4');
  });

  it('перемотка обновляет FEN показанной позиции', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5');
    loadPgn();
    await screen.findByRole('button', { name: 'e4' });
    const fenField = screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder);
    expect(fenField).toHaveValue(fenAfter(['e4', 'e5']));

    
    fireEvent.keyDown(window, { key: 'ArrowLeft' });

    
    expect(currentMove()).toBe('e4');
    await waitFor(() => expect(fenField).toHaveValue(fenAfter(['e4'])));
  });

  it('неотправленный черновик не затирается ходом и уходит после загрузки', async () => {
    
    await openAnalysis();
    const fenField = typeFen(SIMPLE_FEN);
    expect(fenField).toHaveValue(SIMPLE_FEN);

    
    await playMoveAndWait('e2', 'e4');

    
    expect(fenField).toHaveValue(SIMPLE_FEN);

    
    loadFen();

    
    await waitFor(() => expect(pieceCount()).toBe(3));
    expect(fenField).toHaveValue(SIMPLE_FEN);
  });
});

describe('Анализ: ввод PGN', () => {
  it('нелегальная партия объясняется кодом ошибки', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5 2. Nf3 Nf3');

    
    loadPgn();

    
    expect(errorText()).toBe(STR.analysisBoard.illegalPgnMove);
    expect(moveNames()).toEqual([]);
  });

  it('битый FEN в заголовке партии объясняется отдельно', async () => {
    
    await openAnalysis();
    typePgn('[FEN "не fen"]\n\n1. e4');

    
    loadPgn();

    
    expect(errorText()).toBe(STR.analysisBoard.invalidPgnFen);
  });

  it('партия с потерянными вариациями грузится с оговоркой', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5 (1... c5 2. Nf3 Nf3) 2. Nf3');

    
    loadPgn();

    
    expect(errorText()).toBeNull();
    expect(screen.getByText(STR.analysisBoard.pgnVariationsDropped)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
    expect(currentMove()).toBe('Nf3');
  });

  it('файл с несколькими партиями грузит первую и предупреждает', async () => {
    
    await openAnalysis();
    typePgn('1. e4 e5\n\n[Event "second"]\n\n1. d4 d5');

    
    loadPgn();

    
    expect(screen.getByText(STR.analysisBoard.pgnMultipleGames)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5']);
  });

  it('поля не мешают друг другу: битый PGN не блокирует FEN', async () => {
    
    
    await openAnalysis();
    typePgn('1. e4 e5 2. Nf3 Nf3');
    typeFen(SIMPLE_FEN);

    
    loadFen();

    
    expect(errorText()).toBeNull();
    await waitFor(() => expect(pieceCount()).toBe(3));

    
    loadPgn();

    
    expect(errorText()).toBe(STR.analysisBoard.illegalPgnMove);
    expect(pieceCount()).toBe(3);
  });
});
