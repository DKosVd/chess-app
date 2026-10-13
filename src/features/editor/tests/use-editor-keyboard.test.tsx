import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BOARD_LOOK } from '@/features/board-prefs/utils/appearance';
import { EMPTY_SETUP, START_SETUP, withPiece, type Square } from '@/lib/board-setup';
import { HAND_TOOL, type EditorTool } from '@/features/editor/constants';
import { useEditorKeyboard } from '@/features/editor/hooks/use-editor-keyboard';




function press(
  keyboard: { onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void },
  key: string,
  repeat = false,
): void {
  keyboard.onKeyDown({
    key,
    repeat,
    preventDefault: () => undefined,
  } as unknown as React.KeyboardEvent<HTMLElement>);
}


function pressFromPiece(
  keyboard: { onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void },
  key: string,
): void {
  keyboard.onKeyDown({
    key,
    repeat: false,
    target: {} as EventTarget,
    currentTarget: {} as EventTarget,
    preventDefault: () => undefined,
  } as unknown as React.KeyboardEvent<HTMLElement>);
}


function keyboardOf(setup = START_SETUP, orientation: 'white' | 'black' = 'white') {
  const onTool = vi.fn<(tool: EditorTool) => void>();
  const onPlace = vi.fn<(square: Square) => void>();
  const onRemove = vi.fn<(square: Square) => void>();
  const view = renderHook(() =>
    useEditorKeyboard({ setup, look: DEFAULT_BOARD_LOOK, orientation, onTool, onPlace, onRemove }),
  );
  return { ...view, onTool, onPlace, onRemove };
}

describe('Клавиатура редактора: курсор', () => {
  it('начинает с центра доски и подсвечивает клетку акцентом доски', () => {
    
    const { result } = keyboardOf();

    
    expect(result.current.cursor).toBe('e4');
    expect(result.current.cursorStyles.e4?.boxShadow).toContain(DEFAULT_BOARD_LOOK.active);
  });

  it('ходит стрелками и не уходит за край доски', () => {
    
    const { result } = keyboardOf();

    
    act(() => press(result.current, 'ArrowUp'));
    act(() => press(result.current, 'ArrowUp'));
    act(() => press(result.current, 'ArrowUp'));
    act(() => press(result.current, 'ArrowUp'));
    act(() => press(result.current, 'ArrowRight'));

    
    expect(result.current.cursor).toBe('f8');
    expect(result.current.cursorStyles.f8).toBeDefined();

    
    for (let step = 0; step < 6; step += 1) act(() => press(result.current, 'ArrowLeft'));

    
    expect(result.current.cursor).toBe('a8');
  });

  it('на перевёрнутой доске стрелки идут по экрану', () => {
    
    
    const { result } = keyboardOf(START_SETUP, 'black');

    
    act(() => press(result.current, 'ArrowLeft'));
    act(() => press(result.current, 'ArrowUp'));

    
    expect(result.current.cursor).toBe('f3');
  });
});

describe('Клавиатура редактора: клавиши', () => {
  it('цифры выбирают фигуру текущего цвета, Shift переключает цвет', () => {
    
    const { result, onTool } = keyboardOf();

    
    act(() => press(result.current, '2'));

    
    expect(onTool).toHaveBeenLastCalledWith({ kind: 'piece', piece: 'N' });

    
    act(() => press(result.current, 'Shift'));
    act(() => press(result.current, '2'));

    
    expect(onTool).toHaveBeenLastCalledWith({ kind: 'piece', piece: 'n' });
  });

  it('удержание Shift не мигает цветом', () => {
    
    const { result, onTool } = keyboardOf();

    
    act(() => press(result.current, 'Shift', true));
    act(() => press(result.current, '1'));

    
    expect(onTool).toHaveBeenLastCalledWith({ kind: 'piece', piece: 'R' });
  });

  it('Space ставит по инструменту, Delete убирает фигуру с курсора', () => {
    
    const { result, onPlace, onRemove } = keyboardOf();

    
    act(() => press(result.current, ' '));
    act(() => press(result.current, 'Enter'));
    act(() => press(result.current, 'Delete'));
    act(() => press(result.current, 'Backspace'));

    
    expect(onPlace).toHaveBeenNthCalledWith(1, 'e4');
    expect(onPlace).toHaveBeenNthCalledWith(2, 'e4');
    expect(onRemove).toHaveBeenNthCalledWith(1, 'e4');
    expect(onRemove).toHaveBeenNthCalledWith(2, 'e4');
  });

  it('Space с фигуры внутри доски не ставит фигуру — там клавиатурный перенос', () => {
    
    const { result, onPlace, onRemove } = keyboardOf();

    
    act(() => pressFromPiece(result.current, ' '));
    act(() => pressFromPiece(result.current, 'Enter'));

    
    expect(onPlace).not.toHaveBeenCalled();

    
    act(() => pressFromPiece(result.current, 'ArrowUp'));
    act(() => pressFromPiece(result.current, 'Delete'));

    
    expect(result.current.cursor).toBe('e5');
    expect(onRemove).toHaveBeenCalledWith('e5');
  });

  it('Escape снимает инструмент', () => {
    
    const { result, onTool } = keyboardOf();

    
    act(() => press(result.current, 'Escape'));

    
    expect(onTool).toHaveBeenCalledWith(HAND_TOOL);
  });
});

describe('Клавиатура редактора: объявление курсора', () => {
  it('называет клетку, фигуру на ней и цвет для цифр', () => {
    
    const { result } = keyboardOf(withPiece(EMPTY_SETUP, 'e4', 'N'));

    
    expect(result.current.status).toBe('Курсор: e4, белый конь. Ставить: белые.');

    
    act(() => press(result.current, 'Shift'));

    
    expect(result.current.status).toBe('Курсор: e4, белый конь. Ставить: чёрные.');
  });

  it('пустую клетку называет пустой', () => {
    
    const { result } = keyboardOf(EMPTY_SETUP);

    
    expect(result.current.status).toBe('Курсор: e4, пустая клетка. Ставить: белые.');
  });
});
