import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  currentMove,
  moveButton,
  moveNames,
  variationCount,
  waitForAnalysisPanel,
  waitForMoves,
} from '@/test/analysis';
import { playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from '@/features/analysis/constants';




async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await waitForMoves();
}


function openMoveMenu(san: string) {
  fireEvent.contextMenu(moveButton(san));
}

describe('Анализ: подъём линии до главной', () => {
  it('поднимает всю линию, а не только выбранный ход', async () => {
    
    
    await openLine('1. e4 e5 2. Nf3 Nc6');
    fireEvent.click(moveButton('e5'));
    await playMoveAndWait('f1', 'c4');
    await playMoveAndWait('g8', 'f6');
    expect(moveNames().slice(0, 2)).toEqual(['e4', 'e5']);

    
    openMoveMenu('Nf6');
    fireEvent.click(await screen.findByRole('menuitem', { name: STR.gameHistory.movePromoteLine }));

    
    await waitFor(() => expect(moveNames().slice(0, 3)).toEqual(['e4', 'e5', 'Bc4']));
    expect(moveNames()).toContain('Nf6');
    expect(variationCount()).toBeGreaterThan(0);
    expect(currentMove()).toBe('Nf6');
  });

  it('у главной линии пункта нет — там поднимать нечего', async () => {
    
    await openLine('1. e4 e5 2. Nf3 Nc6');

    
    openMoveMenu('Nc6');

    
    expect(await screen.findByRole('menuitem', { name: STR.gameHistory.moveRemove })).toBeTruthy();
    expect(screen.queryByRole('menuitem', { name: STR.gameHistory.movePromoteLine })).toBeNull();
    expect(screen.queryByRole('menuitem', { name: STR.gameHistory.movePromote })).toBeNull();
  });
});

describe('Анализ: комментарий к полуходу', () => {
  it('пишется через меню хода и появляется заметкой рядом с ним', async () => {
    
    await openLine('1. e4 e5');

    
    openMoveMenu('e5');
    fireEvent.click(await screen.findByRole('menuitem', { name: STR.gameHistory.moveComment }));
    const field = await screen.findByLabelText(STR.gameHistory.commentLabel);
    fireEvent.change(field, { target: { value: 'тут соперник ошибся' } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.commentSave }));

    
    expect(await screen.findByText('тут соперник ошибся')).toBeTruthy();
    expect(screen.queryByLabelText(STR.gameHistory.commentLabel)).toBeNull();
    expect(moveNames()).toEqual(['e4', 'e5']);
  });

  it('Escape закрывает редактор, ничего не сохраняя', async () => {
    
    await openLine('1. e4 e5');
    openMoveMenu('e5');
    fireEvent.click(await screen.findByRole('menuitem', { name: STR.gameHistory.moveComment }));
    const field = await screen.findByLabelText(STR.gameHistory.commentLabel);

    
    fireEvent.change(field, { target: { value: 'не сохранять' } });
    fireEvent.keyDown(field, { key: 'Escape' });

    
    expect(screen.queryByLabelText(STR.gameHistory.commentLabel)).toBeNull();
    expect(screen.queryByText('не сохранять')).toBeNull();
  });
});

describe('Анализ: оценка полухода', () => {
  it('ставится числом и знаком через меню и видна рядом с ходом', async () => {
    
    await openLine('1. e4 e5');

    
    openMoveMenu('e5');
    fireEvent.click(await screen.findByRole('menuitem', { name: STR.gameHistory.moveEvaluate }));
    fireEvent.change(screen.getByLabelText(STR.gameHistory.evalLabel), {
      target: { value: '-1.2' },
    });
    fireEvent.click(screen.getByRole('button', { name: STR.evaluation.whiteModerate }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.commentSave }));

    
    expect(await screen.findByText('-1.20')).toBeTruthy();
    expect(screen.getByText('±')).toBeTruthy();
    expect(screen.queryByLabelText(STR.gameHistory.evalLabel)).toBeNull();
  });

  it('нечитаемое число объясняется, редактор остаётся открытым', async () => {
    
    await openLine('1. e4');
    openMoveMenu('e4');
    fireEvent.click(await screen.findByRole('menuitem', { name: STR.gameHistory.moveEvaluate }));
    const field = screen.getByLabelText(STR.gameHistory.evalLabel);

    
    fireEvent.change(field, { target: { value: 'лучше' } });
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.commentSave }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.gameHistory.evalInvalid);
    expect(screen.getByLabelText(STR.gameHistory.evalLabel)).toBe(field);
  });
});

describe('Анализ: вставка в поля позиции', () => {
  
  async function openPositionFields() {
    await renderApp('/analysis');
    await waitForAnalysisPanel();
    fireEvent.click(screen.getByRole('button', { name: STR.analysisBoard.positionTitle }));
    return {
      fen: screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder),
      pgn: screen.getByPlaceholderText(STR.analysisBoard.pgnPlaceholder),
    };
  }

  it('вставка FEN сразу ставит позицию — без кнопки «Загрузить»', async () => {
    
    const { fen } = await openPositionFields();
    const line = '4k3/8/8/8/8/8/8/4K3 w - - 0 1';

    
    fireEvent.paste(fen, { clipboardData: { getData: () => line } });

    
    expect(await screen.findByText(new RegExp(`· ${line}`))).toBeTruthy();
  });

  it('вставка PGN сразу загружает партию', async () => {
    
    const { pgn } = await openPositionFields();

    
    fireEvent.paste(pgn, { clipboardData: { getData: () => '1. d4 d5 2. c4' } });

    
    await waitFor(() => expect(moveNames().slice(0, 3)).toEqual(['d4', 'd5', 'c4']));
  });

  it('нечитаемый FEN остаётся в поле и объясняется', async () => {
    
    const { fen } = await openPositionFields();

    
    fireEvent.paste(fen, { clipboardData: { getData: () => 'не fen' } });

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.analysisBoard.invalidFen);
    expect(fen).toHaveValue('не fen');
  });
});

describe('Анализ: импорт PGN из файла', () => {
  it('читает выбранный файл и загружает партию', async () => {
    
    
    await renderApp('/analysis');
    await waitForAnalysisPanel();
    const input = screen.getByLabelText(STR.analysisBoard.importPgn) as HTMLInputElement;
    expect(input.closest('[data-board-actions]')).not.toBeNull();

    
    const file = new File(['[Event "Test"]\n\n1. d4 d5 2. c4'], 'game.pgn', {
      type: 'application/x-chess-pgn',
    });
    fireEvent.change(input, { target: { files: [file] } });

    
    await waitFor(() => expect(moveNames().slice(0, 3)).toEqual(['d4', 'd5', 'c4']));
    expect(currentMove()).toBe('c4');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('слишком большой файл не читается — говорит об этом', async () => {
    
    await renderApp('/analysis');
    await waitForAnalysisPanel();
    const input = screen.getByLabelText(STR.analysisBoard.importPgn) as HTMLInputElement;
    const big = new File(['x'], 'huge.pgn', { type: 'application/x-chess-pgn' });
    Object.defineProperty(big, 'size', { value: 3 * 1024 * 1024 });

    
    fireEvent.change(input, { target: { files: [big] } });

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.analysisBoard.pgnFileTooBig);
    expect(moveNames()).toEqual([]);
  });
});
