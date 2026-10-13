import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useEditorShortcuts } from '@/features/editor/hooks/use-editor-shortcuts';




function press(
  key: string,
  {
    ctrl = true,
    meta = false,
    shift = false,
    target,
  }: { ctrl?: boolean; meta?: boolean; shift?: boolean; target?: EventTarget } = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: ctrl,
    metaKey: meta,
    shiftKey: shift,
    bubbles: true,
    cancelable: true,
  });
  (target ?? document.body).dispatchEvent(event);
  return event;
}


function shortcuts({ canUndo = true, canRedo = true } = {}) {
  const undo = vi.fn();
  const redo = vi.fn();
  const view = renderHook(() => useEditorShortcuts({ undo, redo, canUndo, canRedo }));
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
    
    const { undo, redo } = shortcuts();

    
    press('z', { ctrl: false, meta: true });
    press('z', { ctrl: false, meta: true, shift: true });

    
    expect(undo).toHaveBeenCalledTimes(1);
    expect(redo).toHaveBeenCalledTimes(1);
  });

  it('⌘Y не трогает: на macOS это «История» браузера', () => {
    
    const { redo } = shortcuts();

    
    const event = press('y', { ctrl: false, meta: true });

    
    expect(redo).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it('когда отменять нечего, событие остаётся браузеру', () => {
    
    const { undo, redo } = shortcuts({ canUndo: false, canRedo: false });

    
    const undoEvent = press('z');
    const redoEvent = press('z', { shift: true });

    
    expect(undo).not.toHaveBeenCalled();
    expect(redo).not.toHaveBeenCalled();
    expect(undoEvent.defaultPrevented).toBe(false);
    expect(redoEvent.defaultPrevented).toBe(false);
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
