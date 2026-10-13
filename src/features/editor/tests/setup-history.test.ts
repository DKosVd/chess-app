import { describe, expect, it } from 'vitest';
import { EMPTY_SETUP, SQUARES, START_SETUP, withPiece, withTurn } from '@/lib/board-setup';
import {
  HISTORY_LIMIT,
  canRedo,
  canUndo,
  currentSetup,
  historyOf,
  pushHistory,
  redoHistory,
  undoHistory,
} from '@/features/editor/utils/setup-history';

describe('История правок расстановки', () => {
  it('начинается с одной позиции: отменять и повторять нечего', () => {
    
    const history = historyOf(START_SETUP);

    
    expect(currentSetup(history)).toBe(START_SETUP);
    expect(canUndo(history)).toBe(false);
    expect(canRedo(history)).toBe(false);
  });

  it('правка становится шагом, «Отменить» возвращает прежнюю позицию, «Повторить» — новую', () => {
    
    const placed = withPiece(START_SETUP, 'e4', 'P');
    const history = pushHistory(historyOf(START_SETUP), placed);

    
    const back = undoHistory(history);

    
    expect(canUndo(history)).toBe(true);
    expect(currentSetup(back)).toBe(START_SETUP);
    expect(canRedo(back)).toBe(true);
    expect(currentSetup(redoHistory(back))).toBe(placed);
  });

  it('правка, ничего не изменившая, в историю не попадает', () => {
    
    const history = pushHistory(historyOf(START_SETUP), { ...START_SETUP });

    
    expect(history.states).toHaveLength(1);
    expect(canUndo(history)).toBe(false);
  });

  it('правка после отмены отрезает «будущее»: ветка истории одна', () => {
    
    const first = withPiece(EMPTY_SETUP, 'e4', 'P');
    const second = withPiece(first, 'e5', 'p');
    const history = undoHistory(pushHistory(pushHistory(historyOf(EMPTY_SETUP), first), second));

    
    const branch = pushHistory(history, withTurn(first, 'b'));

    
    expect(branch.states).toHaveLength(3);
    expect(branch.states).not.toContain(second);
    expect(canRedo(branch)).toBe(false);
  });

  it('на границах истории отмена и повтор ничего не делают', () => {
    
    const history = historyOf(START_SETUP);

    
    expect(undoHistory(history)).toBe(history);
    expect(redoHistory(history)).toBe(history);
  });

  it('длинную историю подрезает с начала, оставляя редактор на последнем шаге', () => {
    
    let history = historyOf(EMPTY_SETUP);
    for (let index = 0; index < HISTORY_LIMIT + 10; index += 1) {
      const setup = withPiece(
        withPiece(EMPTY_SETUP, SQUARES[index % SQUARES.length], 'P'),
        SQUARES[Math.floor(index / SQUARES.length)],
        'p',
      );
      history = pushHistory(history, setup);
    }

    
    expect(history.states).toHaveLength(HISTORY_LIMIT);
    expect(history.index).toBe(HISTORY_LIMIT - 1);
    expect(canUndo(history)).toBe(true);
    expect(canRedo(history)).toBe(false);
  });
});
