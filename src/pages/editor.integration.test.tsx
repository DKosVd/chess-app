import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { palettePieceAria } from '@/features/editor/constants';
import { START_FEN, setupFromFen, type PositionSetup } from '@/lib/board-setup';
import { clickSquare, hasPiece, pieceCount } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function stubClipboard() {
  const writeText = vi.fn(async (_text: string) => undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard');
  Reflect.deleteProperty(document, 'execCommand');
});


async function openEditor(search = ''): Promise<void> {
  await renderApp(`/editor${search}`);
  await screen.findByRole('heading', { name: STR.editor.title });
}


function setupFromUrl(): PositionSetup {
  const value = new URLSearchParams(window.location.search).get('fen');
  if (value === null) throw new Error('в адресе нет ?fen=');
  const setup = setupFromFen(value);
  if (!setup) throw new Error(`адрес не читается: ${value}`);
  return setup;
}


function paletteLabels(): (string | null)[] {
  return screen
    .getAllByRole('group', { name: /фигуры$/ })
    .map((group) => group.getAttribute('aria-label'));
}


function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}


function stubBoardBox(element: HTMLElement): void {
  element.getBoundingClientRect = () =>
    ({
      left: 100,
      top: 50,
      width: 800,
      height: 800,
      right: 900,
      bottom: 850,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    }) as DOMRect;
}


function tintedSquares(): string[] {
  return [...document.querySelectorAll('[data-square]')]
    .filter((square) =>
      [...square.querySelectorAll(':scope > div')].some(
        (layer) => layer instanceof HTMLElement && layer.style.backgroundColor,
      ),
    )
    .map((square) => square.getAttribute('data-square') ?? '');
}


async function flipBoard(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: STR.board.flipAction }));
}

describe('Редактор доски', () => {
  it('открывается стартовой позицией: один набор фигур слева от доски', async () => {
    
    await openEditor();

    
    expect(pieceCount()).toBe(32);
    expect(paletteLabels()).toEqual([STR.editor.paletteBlack, STR.editor.paletteWhite]);

    
    
    
    const tool = document.querySelector('[data-play-tool]');
    expect(tool).toContainElement(screen.getByRole('group', { name: STR.editor.paletteAria }));
    
    
    expect(tool?.previousElementSibling).toHaveAttribute('data-play-back');
  });

  it('инструменты палитры подписаны словами, а не только значком', async () => {
    
    await openEditor();

    
    
    
    expect(screen.getAllByText(STR.editor.handShort)).toHaveLength(1);
    expect(screen.getAllByText(STR.editor.trashShort)).toHaveLength(1);

    
    for (const button of screen.getAllByRole('button', { name: STR.editor.hand })) {
      expect(button).not.toHaveAttribute('title');
    }
  });

  it('фигуру из палитры ставит клик по клетке, а убирает правый клик', async () => {
    
    const user = userEvent.setup();
    await openEditor();

    
    await user.click(screen.getByRole('button', { name: palettePieceAria('r', 'w') }));
    clickSquare('d4');

    
    expect(pieceCount()).toBe(33);
    expect(hasPiece('d4')).toBe(true);

    
    const square = document.querySelector('[data-square="d4"]');
    if (!square) throw new Error('клетка d4 не найдена');
    fireEvent.contextMenu(square);

    
    expect(hasPiece('d4')).toBe(false);
    expect(pieceCount()).toBe(32);
  });

  it('корзина убирает фигуру кликом', async () => {
    
    const user = userEvent.setup();
    await openEditor();

    
    await user.click(screen.getAllByRole('button', { name: STR.editor.trash })[0]);
    clickSquare('e2');

    
    expect(hasPiece('e2')).toBe(false);
    expect(pieceCount()).toBe(31);
  });

  it('переворот доски переставляет ряды палитры вместе с доской', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    expect(firstSquare()).toBe('a8');

    
    await flipBoard(user);

    
    await waitFor(() => expect(firstSquare()).toBe('h1'));
    expect(paletteLabels()).toEqual([STR.editor.paletteWhite, STR.editor.paletteBlack]);
  });
});

describe('Редактор доски: адрес', () => {
  it('открывает расстановку из ?fen= и переписывает адрес на каждую правку', async () => {
    
    const fen = '4k3/8/8/8/8/8/8/4K3 b Kq e3 0 1';
    const user = userEvent.setup();
    await openEditor(`?fen=${encodeURIComponent(fen)}`);
    expect(pieceCount()).toBe(2);
    expect(screen.getByText(new RegExp(`^${STR.board.turnBlack}`))).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: palettePieceAria('r', 'w') }));
    clickSquare('d4');

    
    await waitFor(() => expect(setupFromUrl().pieces.d4).toBe('R'));
    expect(setupFromUrl().turn).toBe('b');
    expect(setupFromUrl().castling).toEqual({ K: true, Q: false, k: false, q: true });
    expect(setupFromUrl().enPassant).toBe('e3');
  });

  it('битую ссылку показывает ошибкой, а первая правка её снимает', async () => {
    
    const user = userEvent.setup();
    await openEditor('?fen=%D0%B5%D1%80%D1%83%D0%BD%D0%B4%D0%B0');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.editor.linkBroken);
    expect(pieceCount()).toBe(32);

    
    await user.click(screen.getByRole('button', { name: palettePieceAria('n', 'w') }));
    clickSquare('d4');

    
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(setupFromUrl().pieces.d4).toBe('N');
  });

  it('чужую строку FEN ставят полем: Enter меняет позицию, «Отменить» возвращает', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    const field = screen.getByLabelText(STR.editor.fenLabel);

    
    await user.clear(field);
    await user.type(field, '4k3/8/8/8/8/8/8/4K3 b{Enter}');

    
    await waitFor(() => expect(setupFromUrl().pieces.e8).toBe('k'));
    expect(setupFromUrl().turn).toBe('b');
    expect(pieceCount()).toBe(2);
    expect(field).toHaveValue('4k3/8/8/8/8/8/8/4K3 b - - 0 1');

    
    await user.click(screen.getByRole('button', { name: STR.editor.undo }));

    
    await waitFor(() => expect(pieceCount()).toBe(32));
    expect(setupFromUrl().pieces.e1).toBe('K');
  });

  it('нечитаемую строку поле не ставит и объясняет словами', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    const field = screen.getByLabelText(STR.editor.fenLabel);

    
    await user.clear(field);
    await user.type(field, 'это не FEN{Enter}');

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.editor.fenInvalid);
    expect(pieceCount()).toBe(32);
    expect(field).toHaveValue('это не FEN');

    
    await user.type(field, '{Escape}');

    
    expect(screen.queryByRole('alert')).toBeNull();
    expect(field).toHaveValue(START_FEN);
  });

  it('уход из поля ставит разобранную строку, а мусор молчит до Enter', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    const field = screen.getByLabelText(STR.editor.fenLabel);
    const board = screen.getByRole('group', { name: STR.editor.boardKeysAria });

    
    await user.clear(field);
    await user.type(field, '4k3/8/8/8/8/8/8/4K3 b');
    await user.click(board);

    
    await waitFor(() => expect(pieceCount()).toBe(2));
    expect(setupFromUrl().turn).toBe('b');

    
    await user.clear(field);
    await user.type(field, 'чепуха');
    await user.click(board);

    
    expect(pieceCount()).toBe(2);
    expect(field).toHaveValue('чепуха');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('ошибка поля важнее ошибки ссылки и связана с полем', async () => {
    
    const user = userEvent.setup();
    await openEditor('?fen=%D0%B5%D1%80%D1%83%D0%BD%D0%B4%D0%B0');
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.editor.linkBroken);

    
    const field = screen.getByLabelText(STR.editor.fenLabel);
    expect(field).toHaveAttribute('title', START_FEN);
    expect(field.getAttribute('aria-describedby')).toBeTruthy();

    
    await user.clear(field);
    await user.type(field, 'чепуха{Enter}');

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.editor.fenInvalid);

    
    await user.type(field, '{Escape}');

    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.editor.linkBroken);
  });

  it('чужие параметры адреса уходят: редактор держит только ?fen=', async () => {
    
    const user = userEvent.setup();
    await openEditor('?pgn=1.%20e4');
    expect(pieceCount()).toBe(32);

    
    await user.click(screen.getByRole('button', { name: palettePieceAria('q', 'b') }));
    clickSquare('d5');

    
    await waitFor(() => expect(window.location.search).not.toContain('pgn='));
    expect(setupFromUrl().pieces.d5).toBe('q');
  });
});

describe('Редактор доски: панель', () => {
  it('разбор закрыт, пока позиция не могла возникнуть в партии', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);

    
    expect(screen.getByRole('button', { name: STR.editor.analyze })).toBeDisabled();
    expect(screen.queryByRole('link', { name: STR.editor.analyze })).toBeNull();
    const reason = screen.getByText(new RegExp(STR.editor.analyzeBlocked));
    expect(reason).toHaveTextContent(STR.editor.flaws.noWhiteKing);
    
    expect(reason).toHaveTextContent(STR.editor.analyzeBlockedFix);
  });

  it('подсказки о ссылке больше нет, а копирование осталось', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);

    
    
    expect(screen.queryByText(/позиция в ссылке/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.editor.copyFen })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.editor.copyLink })).toBeInTheDocument();
  });

  it('позицию из партии разбор открывает ссылкой в новой вкладке', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('4k3/8/8/8/8/8/8/4K3 w - - 0 1')}`);

    
    const link = screen.getByRole('link', { name: STR.editor.analyze });
    expect(link).toHaveAttribute('href', expect.stringContaining('/analysis?fen='));
    expect(link).toHaveAttribute('target', '_blank');
    
    
    const undo = screen.getByRole('button', { name: STR.editor.undo });
    expect(link.parentElement).toBe(undo.parentElement);
  });

  it('разбор открывается той же стороной доски, что в редакторе', async () => {
    
    const user = userEvent.setup();
    await openEditor(`?fen=${encodeURIComponent('4k3/8/8/8/8/8/8/4K3 w - - 0 1')}`);
    expect(screen.getByRole('link', { name: STR.editor.analyze })).toHaveAttribute(
      'href',
      expect.stringContaining('orientation=white'),
    );

    
    await flipBoard(user);

    
    await waitFor(() =>
      expect(screen.getByRole('link', { name: STR.editor.analyze })).toHaveAttribute(
        'href',
        expect.stringContaining('orientation=black'),
      ),
    );
  });

  it('сторона хода, рокировки и взятие на проходе меняют расстановку', async () => {
    
    const user = userEvent.setup();
    await openEditor();

    
    await user.click(screen.getByRole('tab', { name: STR.editor.turnBlack }));

    
    await waitFor(() => expect(setupFromUrl().turn).toBe('b'));

    
    await user.click(screen.getByRole('switch', { name: STR.editor.castlingWhiteShort }));

    
    await waitFor(() =>
      expect(setupFromUrl().castling).toEqual({ K: false, Q: true, k: true, q: true }),
    );

    
    await user.selectOptions(screen.getByLabelText(STR.editor.enPassantLabel), 'e3');

    
    await waitFor(() => expect(setupFromUrl().enPassant).toBe('e3'));
  });

  it('«Очистить доску» становится шагом, «Отменить» его возвращает', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    expect(screen.getByRole('button', { name: STR.editor.undo })).toBeDisabled();

    
    await user.click(screen.getByRole('button', { name: STR.editor.clearBoard }));
    expect(pieceCount()).toBe(0);

    
    await user.click(screen.getByRole('button', { name: STR.editor.undo }));

    
    expect(pieceCount()).toBe(32);
    await waitFor(() => expect(setupFromUrl().pieces.e2).toBe('P'));
  });

  it('«Скопировать ссылку» кладёт в буфер адрес редактора и называет предмет', async () => {
    
    
    const writeText = stubClipboard();
    await openEditor();

    
    fireEvent.click(screen.getByRole('button', { name: STR.editor.copyLink }));

    
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(String(writeText.mock.calls[0]?.[0])).toContain('/editor?fen=');
    expect(await screen.findByText(STR.editor.copiedLink)).toBeInTheDocument();
  });

  it('«Скопировать FEN» кладёт в буфер текущую строку', async () => {
    
    const writeText = stubClipboard();
    await openEditor(`?fen=${encodeURIComponent('4k3/8/8/8/8/8/8/4K3 w - - 0 1')}`);

    
    fireEvent.click(screen.getByRole('button', { name: STR.editor.copyFen }));

    
    await waitFor(() =>
      expect(String(writeText.mock.calls[0]?.[0])).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1'),
    );
    expect(await screen.findByText(STR.editor.copiedFen)).toBeInTheDocument();
  });
});

describe('Редактор доски: клавиатура', () => {
  it('справка называет отмену: сочетание не спрятано', async () => {
    
    await openEditor();

    
    expect(screen.getByText(STR.editor.keyboardHint)).toHaveTextContent('Ctrl+Z');

    
    expect(screen.getByRole('button', { name: STR.editor.undo })).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+Z Meta+Z',
    );
  });

  it('Ctrl+Z отменяет правку, Ctrl+Shift+Z её возвращает', async () => {
    
    const user = userEvent.setup();
    await openEditor();
    await user.click(screen.getAllByRole('button', { name: STR.editor.trash })[0]);
    clickSquare('h1');
    expect(pieceCount()).toBe(31);

    
    await user.keyboard('{Control>}z{/Control}');

    
    await waitFor(() => expect(pieceCount()).toBe(32));

    
    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');

    
    await waitFor(() => expect(pieceCount()).toBe(31));
  });

  it('стрелки водят курсор, цифры выбирают фигуру, Space ставит её', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);
    const board = screen.getByRole('group', { name: STR.editor.boardKeysAria });
    
    expect(screen.getByText(/Курсор: e4/)).toBeInTheDocument();

    
    fireEvent.keyDown(board, { key: 'ArrowUp' });
    fireEvent.keyDown(board, { key: '2' });
    fireEvent.keyDown(board, { key: ' ' });

    
    expect(hasPiece('e5')).toBe(true);
    expect(screen.getByText(/Курсор: e5/)).toBeInTheDocument();

    
    fireEvent.keyDown(board, { key: 'Delete' });

    
    expect(hasPiece('e5')).toBe(false);
    expect(pieceCount()).toBe(0);
  });

  it('Shift переключает цвет: та же цифра даёт чёрную фигуру', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);
    const board = screen.getByRole('group', { name: STR.editor.boardKeysAria });

    
    fireEvent.keyDown(board, { key: 'Shift' });
    fireEvent.keyDown(board, { key: '6' });
    fireEvent.keyDown(board, { key: ' ' });

    
    const piece = document.querySelector('[data-square="e4"] [data-piece]');
    expect(piece?.getAttribute('data-piece')).toContain('bP');
    expect(screen.getByText(new RegExp(STR.editor.placingBlack))).toBeInTheDocument();
  });
});

describe('Редактор доски: перенос из палитры', () => {
  it('ставит фигуру на клетку под указателем и показывает призрак', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);
    const board = screen.getByRole('group', { name: STR.editor.boardKeysAria });
    stubBoardBox(board);

    
    fireEvent.pointerDown(screen.getByRole('button', { name: palettePieceAria('q', 'w') }), {
      clientX: 200,
      clientY: 200,
    });
    fireEvent.pointerMove(window, { clientX: 500, clientY: 450 });

    
    expect(document.querySelector('[data-drag-ghost]')).not.toBeNull();
    expect(tintedSquares()).toEqual(['e4']);

    
    fireEvent.pointerUp(window, { clientX: 500, clientY: 450 });

    
    expect(hasPiece('e4')).toBe(true);
    expect(document.querySelector('[data-drag-ghost]')).toBeNull();
    expect(tintedSquares()).toEqual([]);
    expect(screen.getAllByRole('button', { name: palettePieceAria('q', 'w') })[0]).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('отпущенная мимо доски фигура ничего не ставит и не меняет инструмент', async () => {
    
    await openEditor(`?fen=${encodeURIComponent('8/8/8/8/8/8/8/8 w - - 0 1')}`);
    const board = screen.getByRole('group', { name: STR.editor.boardKeysAria });
    stubBoardBox(board);

    
    fireEvent.pointerDown(screen.getByRole('button', { name: palettePieceAria('r', 'w') }), {
      clientX: 500,
      clientY: 450,
    });
    fireEvent.pointerMove(window, { clientX: 40, clientY: 40 });
    fireEvent.pointerUp(window, { clientX: 40, clientY: 40 });

    
    expect(pieceCount()).toBe(0);
    expect(document.querySelector('[data-drag-ghost]')).toBeNull();
    expect(screen.getAllByRole('button', { name: palettePieceAria('r', 'w') })[0]).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
