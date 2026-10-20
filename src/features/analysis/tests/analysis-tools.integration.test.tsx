import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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
import { pgnFileName } from '@/features/analysis/utils/download-pgn';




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

describe('Анализ: экспорт PGN', () => {
  it('иконка в ряду действий скачивает партию файлом .pgn', async () => {
    
    
    await openLine('1. e4 e5');
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:pgn');
    const revokeObjectURL = vi.fn((_url: string) => {});
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const button = screen.getByRole('button', { name: STR.analysisBoard.exportPgn });

    
    expect(button.closest('[data-board-actions]')).not.toBeNull();

    
    fireEvent.click(button);

    
    
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe('application/x-chess-pgn');
    expect(await blob.text()).toContain('1. e4 e5');
    const anchor = click.mock.instances[0] as HTMLAnchorElement;
    expect(anchor.download).toBe(pgnFileName());
    expect(anchor.download).toMatch(/^strong-moves-\d{4}-\d{2}-\d{2}\.pgn$/);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:pgn');
    click.mockRestore();
  });

  it('имя файла — дата выгрузки', () => {
    
    
    expect(pgnFileName('2026-10-20')).toBe('strong-moves-2026-10-20.pgn');
  });

  it('без ходов кнопки нет — пустой файл отдавать нечего', async () => {
    
    await renderApp('/analysis');
    await waitForAnalysisPanel();

    
    expect(screen.queryByRole('button', { name: STR.analysisBoard.exportPgn })).toBeNull();
  });
});
