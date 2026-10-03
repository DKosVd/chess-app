import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useEditorShortcuts } from './use-editor-shortcuts';




function press(
  key: string,
  {
    ctrl = true,
    shift = false,
    target,
  }: { ctrl?: boolean; shift?: boolean; target?: EventTarget } = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: ctrl,
    metaKey: false,
    shiftKey: shift,
    bubbles: true,
    cancelable: true,
  });
  (target ?? document.body).dispatchEvent(event);
  return event;
}


function shortcuts() {
  const undo = vi.fn();
  const redo = vi.fn();
  const view = renderHook(() => useEditorShortcuts({ undo, redo }));
  return { ...view, undo, redo };
}

describe('Сочетания клавиш редактора', () => {
  it('Ctrl+Z отменяет, Ctrl+Shift+Z и Ctrl+Y повторяют', () => {
    
    const { undo, redo } = shortcuts();

    
    press('z');
    press('z', { shift: true });
    press('y');

    
    expect(undo).toHaveBeenCalledTimes(1);
    expect(redo).toHaveBeenCalledTimes(2);
  });

  it('работает и с Cmd: у клавиатуры macOS свой модификатор', () => {
    
    const { undo } = shortcuts();

    
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', metaKey: true, bubbles: true, cancelable: true }),
    );

    
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('свои события гасит, чтобы браузер не отменял что-то своё', () => {
    
    const { undo } = shortcuts();

    
    const handled = press('z');
    const other = press('a');

    
    expect(handled.defaultPrevented).toBe(true);
    expect(other.defaultPrevented).toBe(false);
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('в поле ввода не вмешивается: там Ctrl+Z отменяет набранное', () => {
    
    const { undo, redo } = shortcuts();
    const input = document.createElement('input');
    document.body.append(input);

    
    const inInput = press('z', { target: input });
    press('y', { target: input });

    
    expect(undo).not.toHaveBeenCalled();
    expect(redo).not.toHaveBeenCalled();
    expect(inInput.defaultPrevented).toBe(false);

    input.remove();
  });

  it('без модификатора буквы остаются буквами', () => {
    
    const { undo, redo } = shortcuts();

    
    press('z', { ctrl: false });
    press('y', { ctrl: false });

    
    expect(undo).not.toHaveBeenCalled();
    expect(redo).not.toHaveBeenCalled();
  });

  it('после размонтирования слушателя нет', () => {
    
    const { undo, unmount } = shortcuts();

    
    unmount();
    press('z');

    
    expect(undo).not.toHaveBeenCalled();
  });
});
