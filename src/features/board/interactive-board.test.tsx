import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ARROW_COLORS, BOARD_DARK_SQUARE, BOARD_LIGHT_SQUARE } from './constants';
import { InteractiveBoard } from './interactive-board';



const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


function square(squareId: string): HTMLElement {
  const element = document.querySelector(`[data-square="${squareId}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`Клетки ${squareId} нет на доске`);
  return element;
}


function notation(squareId: string): HTMLElement {
  const element = square(squareId).querySelector(':scope > span');
  if (!(element instanceof HTMLElement)) throw new Error(`Координат нет на клетке ${squareId}`);
  return element;
}


function glyphs(squareId: string): HTMLElement[] {
  return Array.from(notation(squareId).querySelectorAll('span'));
}


function rgb(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255})`;
}


function squareLayer(squareId: string): HTMLElement {
  const layers = square(squareId).querySelectorAll(':scope > div');
  const layer = layers[layers.length - 1];
  if (!(layer instanceof HTMLElement)) throw new Error(`Слоя стилей нет на клетке ${squareId}`);
  return layer;
}

describe('Доска: координаты клеток', () => {
  it('на светлой клетке координаты тёмные, на тёмной — светлые (по теме)', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    expect(notation('h1').style.color).toBe(rgb(BOARD_DARK_SQUARE));
    expect(notation('a1').style.color).toBe(rgb(BOARD_LIGHT_SQUARE));
  });

  it('глиф меньше библиотечного и поднят над фигурой', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    const corner = glyphs('a1');
    const fileOnly = glyphs('h1');

    
    expect(corner).toHaveLength(2);
    expect(fileOnly).toHaveLength(1);
    for (const glyph of [...corner, ...fileOnly]) {
      expect(glyph.style.fontSize).toBe('11px');
      expect(glyph.style.zIndex).toBe('1');
    }
  });

  it('буква уходит в правый нижний угол, цифра — в левый верхний', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    const [alpha, numeric] = glyphs('a1');

    
    expect(alpha.textContent).toBe('a');
    expect(numeric.textContent).toBe('1');
    expect(Number.parseFloat(alpha.style.right)).toBeGreaterThan(0);
    expect(Number.parseFloat(numeric.style.left)).toBeGreaterThan(0);
  });
});

describe('Доска: рисование правой кнопкой', () => {
  it('ставит круг, с Shift — другим цветом, повторный клик снимает', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    const target = square('e4');

    
    fireEvent.mouseDown(target, { button: 2, shiftKey: true });
    fireEvent.contextMenu(target);
    const marked = squareLayer('e4').style.boxShadow;

    fireEvent.contextMenu(target);
    const cleared = squareLayer('e4').style.boxShadow;

    
    expect(marked).toContain(ARROW_COLORS.success);
    expect(cleared).not.toContain(ARROW_COLORS.success);
  });

  it('без модификатора рисует базовым цветом', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    const target = square('d5');

    
    fireEvent.mouseDown(target, { button: 2 });
    fireEvent.contextMenu(target);

    
    expect(squareLayer('d5').style.boxShadow).toContain(ARROW_COLORS.primary);
  });

  it('левый клик по доске снимает круги', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    fireEvent.contextMenu(square('e4'));
    expect(squareLayer('e4').style.boxShadow).toContain(ARROW_COLORS.primary);

    
    fireEvent.click(square('e2'));

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.primary);
  });

  it('после хода старые метки не переезжают на новую позицию', () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);
    fireEvent.contextMenu(square('e4'));
    expect(squareLayer('e4').style.boxShadow).toContain(ARROW_COLORS.primary);

    
    rerender(
      <InteractiveBoard fen="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1" />,
    );

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.primary);
  });
});
