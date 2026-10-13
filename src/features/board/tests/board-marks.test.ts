import { describe, expect, it } from 'vitest';
import { ARROW_COLORS, HIGHLIGHT } from '@/features/board/constants';
import {
  checkSquareStyle,
  EMPTY_SQUARE_STYLES,
  markRoleOf,
  markSquareStyles,
  mergeSquareStyles,
  withMark,
  type BoardMarks,
} from '@/features/board/utils/board-marks';



describe('Рисование: цвет по модификатору', () => {
  it('без модификатора — зелёная метка, с клавишей — своя роль', () => {
    
    
    expect(markRoleOf({})).toBe('success');
    expect(markRoleOf({ shiftKey: true })).toBe('primary');
    expect(markRoleOf({ ctrlKey: true })).toBe('danger');
    expect(markRoleOf({ altKey: true })).toBe('info');
  });

  it('Meta не даёт белого круга — белый сливается со светлой клеткой', () => {
    
    expect(markRoleOf({ metaKey: true })).toBe('success');
    expect(markRoleOf({ metaKey: true, shiftKey: true })).toBe('primary');
  });

  it('при нескольких зажатых клавишах роль выбирается по приоритету', () => {
    
    expect(markRoleOf({ shiftKey: true, ctrlKey: true })).toBe('danger');
    expect(markRoleOf({ shiftKey: true, altKey: true })).toBe('info');
  });
});

describe('Рисование: метка на клетке', () => {
  it('ставит метку, повторный клик снимает, другой цвет — перекрашивает', () => {
    
    const empty: BoardMarks = {};

    
    const red = withMark(empty, 'e4', 'danger');
    const again = withMark(red, 'e4', 'danger');
    const green = withMark(red, 'e4', 'success');

    
    expect(empty).toEqual({});
    expect(red).toEqual({ e4: 'danger' });
    expect(again).toEqual({});
    expect(green).toEqual({ e4: 'success' });
  });

  it('рисует круг цветом роли внутри клетки', () => {
    
    const styles = markSquareStyles({ e4: 'info' });

    
    expect(styles.e4?.borderRadius).toBe('50%');
    expect(styles.e4?.boxShadow).toContain(ARROW_COLORS.info);
  });
});

describe('Рисование: слои стилей', () => {
  it('шах заливает клетку целиком, а не обводит её кольцом', () => {
    
    const style = checkSquareStyle();

    
    expect(style.backgroundColor).toBe(HIGHLIGHT.check);
    expect(style.boxShadow).toBeUndefined();
  });

  it('заливка шаха идёт верхним слоем, а метка игрока не теряется', () => {
    
    const merged = mergeSquareStyles(
      { e4: { backgroundColor: 'var(--board-active)' } },
      markSquareStyles({ e4: 'danger' }),
      { e4: checkSquareStyle() },
    );

    
    expect(merged.e4?.backgroundColor).toBe(HIGHLIGHT.check);
    expect(merged.e4?.boxShadow).toContain(ARROW_COLORS.danger);
  });

  it('берёт прочие свойства из верхнего слоя и пропускает пустые', () => {
    
    const merged = mergeSquareStyles(
      { a1: { backgroundImage: 'radial-gradient(...)' } },
      undefined,
      { a1: { borderRadius: '50%' } },
    );

    
    expect(merged.a1).toEqual({ backgroundImage: 'radial-gradient(...)', borderRadius: '50%' });
  });

  it('без записей отдаёт общую ссылку, а не новый объект', () => {
    
    
    const empty = mergeSquareStyles(undefined, EMPTY_SQUARE_STYLES, {});

    
    expect(empty).toBe(EMPTY_SQUARE_STYLES);
  });

  it('с записями создаёт свою карту и не мутирует входные слои', () => {
    
    const layer = { e4: { boxShadow: 'inset 0 0 0 4px red' } };

    
    const merged = mergeSquareStyles(layer);

    
    expect(merged).not.toBe(layer);
    expect(merged).not.toBe(EMPTY_SQUARE_STYLES);
    expect(layer).toEqual({ e4: { boxShadow: 'inset 0 0 0 4px red' } });
  });
});
