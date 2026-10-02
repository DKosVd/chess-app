import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { gameReviewHref } from '@/features/game-review/constants';
import { moveNames } from '@/test/analysis';
import { hasPiece } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



const GAME = '1. e4 e5 2. Nf3 Nc6';

describe('Оценка игры: импорт партии', () => {
  it('принимает PGN: показываются доска и список главной линии', async () => {
    
    await renderApp('/game-review');
    const field = await screen.findByLabelText(STR.gameReview.pgnLabel);

    
    fireEvent.change(field, { target: { value: GAME } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(document.querySelector('[data-play-panel]')).not.toBeNull();
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    
    expect(hasPiece('e2')).toBe(true);
  });

  it('перематывает партию: клик по ходу ставит позицию на доску', async () => {
    
    await renderApp('/game-review');
    const field = await screen.findByLabelText(STR.gameReview.pgnLabel);
    fireEvent.change(field, { target: { value: GAME } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    fireEvent.click(await screen.findByRole('button', { name: 'e4' }));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(hasPiece('e2')).toBe(false);
  });

  it('открывает партию из ссылки ?pgn=', async () => {
    
    await renderApp(gameReviewHref(GAME));

    
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.anotherTitle }));
    expect(screen.getByLabelText(STR.gameReview.pgnLabel)).toHaveValue(GAME);
  });

  it('на битом PGN показывает ошибку и не рисует доску', async () => {
    
    await renderApp('/game-review');
    const field = await screen.findByLabelText(STR.gameReview.pgnLabel);

    
    fireEvent.change(field, { target: { value: '1. e4 e5 2. e4' } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(document.querySelector('[data-play-board]')).toBeNull();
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

    
    fireEvent.change(await screen.findByLabelText(STR.gameReview.pgnLabel), {
      target: { value: pgn },
    });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    expect(await screen.findByText('Лайт Игрок — Сильный Игрок · 1-0')).toBeInTheDocument();
    expect(screen.getByText(STR.gameReview.variationsDropped)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
  });

  it('сообщает, что в тексте несколько партий', async () => {
    
    const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';
    await renderApp('/game-review');

    
    fireEvent.change(await screen.findByLabelText(STR.gameReview.pgnLabel), {
      target: { value: multi },
    });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    expect(await screen.findByText(STR.gameReview.multipleGames)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('неудачная загрузка не сбрасывает открытую партию', async () => {
    
    await renderApp('/game-review');
    fireEvent.change(await screen.findByLabelText(STR.gameReview.pgnLabel), {
      target: { value: GAME },
    });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));
    expect(await screen.findByText(STR.gameReview.movesTitle)).toBeInTheDocument();

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.anotherTitle }));
    const field = screen.getByLabelText(STR.gameReview.pgnLabel);
    fireEvent.change(field, { target: { value: '1. e4 e5 2. e4' } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameReview.load }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameReview.illegalMove);
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
  });
});
