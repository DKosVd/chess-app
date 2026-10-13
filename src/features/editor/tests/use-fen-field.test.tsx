import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { START_FEN, type PositionSetup } from '@/lib/board-setup';
import { STR } from '@/ui/strings';
import { useFenField } from '@/features/editor/hooks/use-fen-field';




function fieldOf({ fen = START_FEN }: { fen?: string } = {}) {
  const onLoad = vi.fn<(setup: PositionSetup) => void>();
  const view = renderHook(() => useFenField({ fen, onLoad }));
  return { ...view, onLoad };
}

describe('Поле FEN: показ', () => {
  it('без правок показывает текущую расстановку', () => {
    
    const { result } = fieldOf();

    
    expect(result.current.value).toBe(START_FEN);
    expect(result.current.error).toBeNull();
  });

  it('правка поля не трогает доску: строка станет позицией только после разбора', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('4k3/8/8/8/8/8/8/4K3 w - - 0 1'));

    
    expect(result.current.value).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    expect(onLoad).not.toHaveBeenCalled();
  });
});

describe('Поле FEN: постановка', () => {
  it('Enter ставит разобранную позицию и возвращает поле к расстановке', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('4k3/8/8/8/8/8/8/4K3 b'));
    act(() => result.current.onApply());

    
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(onLoad.mock.calls[0][0]).toEqual({
      pieces: { e8: 'k', e1: 'K' },
      turn: 'b',
      castling: { K: false, Q: false, k: false, q: false },
      enPassant: null,
    });
    expect(result.current.error).toBeNull();
  });

  it('мусор не ставится и объясняется словами, черновик остаётся', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('это не FEN'));
    act(() => result.current.onApply());

    
    expect(onLoad).not.toHaveBeenCalled();
    expect(result.current.error).toBe(STR.editor.fenInvalid);
    expect(result.current.value).toBe('это не FEN');
  });

  it('нечего ставить — ничего не делает', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onApply());

    
    expect(onLoad).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });

  it('пустое поле — это «верни как было», а не ошибка', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('   '));
    act(() => result.current.onApply());

    
    expect(result.current.value).toBe(START_FEN);
    expect(onLoad).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });
});

describe('Поле FEN: выход из черновика', () => {
  it('уход из поля ставит разобранную строку без Enter', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('4k3/8/8/8/8/8/8/4K3 b'));
    act(() => result.current.onBlurOnly());

    
    expect(onLoad).toHaveBeenCalledTimes(1);
    expect(result.current.value).toBe(START_FEN);
  });

  it('уход из поля с мусором молчит: ошибку даёт только Enter', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onValueChange('это не FEN'));
    act(() => result.current.onBlurOnly());

    
    expect(onLoad).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
    expect(result.current.value).toBe('это не FEN');
  });

  it('уход из пустого поля и из нетронутого поля — ничего не делает', () => {
    
    const { result, onLoad } = fieldOf();

    
    act(() => result.current.onBlurOnly());
    act(() => result.current.onValueChange('   '));
    act(() => result.current.onBlurOnly());

    
    expect(onLoad).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
    expect(result.current.value).toBe('   ');
  });

  it('Esc возвращает текущую расстановку и снимает ошибку', () => {
    
    const { result } = fieldOf();
    act(() => result.current.onValueChange('чепуха'));
    act(() => result.current.onApply());

    
    act(() => result.current.onReset());

    
    expect(result.current.value).toBe(START_FEN);
    expect(result.current.error).toBeNull();
  });

  it('правка строки снимает прежнюю ошибку', () => {
    
    const { result } = fieldOf();
    act(() => result.current.onValueChange('чепуха'));
    act(() => result.current.onApply());

    
    act(() => result.current.onValueChange('чепуха 2'));

    
    expect(result.current.error).toBeNull();
  });
});
