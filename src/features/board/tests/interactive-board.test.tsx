import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useBoardExtrasStore } from '@/features/board/hooks/board-extras-store';
import {
  ARROW_COLORS,
  BOARD_ANIMATION_MS,
  BOARD_DARK_SQUARE,
  BOARD_LIGHT_SQUARE,
  CAPTURE_FADE_OPACITY,
} from '@/features/board/constants';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { ARROW_SHAFT_WIDTH } from '@/features/board/utils/arrow-geometry';
import { resetBoardSounds } from '@/features/board/utils/sound';
import { DEFAULT_BOARD_APPEARANCE } from '@/api/profile';
import { boardLookOf } from '@/features/board-prefs/utils/appearance';
import { pieceRenderersOf } from '@/features/board-prefs/utils/piece-sets';
import { STR } from '@/ui/strings';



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

  it('координаты перекрашиваются вместе с палитрой, а не остаются темой', () => {
    
    const grey = {
      light: '#ffffff',
      dark: '#c4c4c4',
      active: 'rgba(15, 158, 106, 0.45)',
      activeSoft: 'rgba(15, 158, 106, 0.3)',
      dot: 'rgba(15, 158, 106, 0.7)',
      shadow: 'none',
      size: 1,
      
      pieces: pieceRenderersOf('classic'),
    };
    render(<InteractiveBoard fen={START_FEN} look={grey} />);

    
    expect(notation('h1').style.color).toBe(rgb('#c4c4c4'));
    expect(notation('a1').style.color).toBe(rgb('#ffffff'));
    
    expect(notation('a1').style.textShadow).toContain('#c4c4c4');
  });

  it('фигуры выбранного набора доходят до доски', () => {
    
    render(
      <InteractiveBoard fen={START_FEN} look={boardLookOf(DEFAULT_BOARD_APPEARANCE, 'flat')} />,
    );

    
    expect(document.querySelectorAll('svg[data-piece-set="flat"]').length).toBeGreaterThan(0);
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

    
    expect(marked).toContain(ARROW_COLORS.primary);
    expect(cleared).not.toContain(ARROW_COLORS.primary);
  });

  it('без модификатора рисует зелёным', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    const target = square('d5');

    
    fireEvent.mouseDown(target, { button: 2 });
    fireEvent.contextMenu(target);

    
    expect(squareLayer('d5').style.boxShadow).toContain(ARROW_COLORS.success);
  });

  it('левый клик по доске снимает круги', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    fireEvent.contextMenu(square('e4'));
    expect(squareLayer('e4').style.boxShadow).toContain(ARROW_COLORS.success);

    
    fireEvent.click(square('e2'));

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.success);
  });

  it('после хода старые метки не переезжают на новую позицию', () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);
    fireEvent.contextMenu(square('e4'));
    expect(squareLayer('e4').style.boxShadow).toContain(ARROW_COLORS.success);

    
    rerender(
      <InteractiveBoard fen="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1" />,
    );

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.primary);
  });

  it('выключенное рисование гасит и новые пометки, и уже поставленные', () => {
    
    useBoardExtrasStore.setState({ drawing: true });
    render(<InteractiveBoard fen={START_FEN} />);
    fireEvent.contextMenu(square('e4'));
    expect(squareLayer('e4').style.boxShadow).toContain(ARROW_COLORS.success);

    
    act(() => useBoardExtrasStore.setState({ drawing: false }));

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.success);
    fireEvent.mouseDown(square('d5'), { button: 2 });
    fireEvent.contextMenu(square('d5'));
    expect(squareLayer('d5').style.boxShadow).not.toContain(ARROW_COLORS.success);
  });
});

describe('Доска: стрелки, нарисованные правой кнопкой', () => {
  
  
  beforeEach(() => {
    act(() => useBoardExtrasStore.setState({ drawing: true }));
  });

  
  function dragRight(from: string, to: string, modifiers: Record<string, boolean> = {}) {
    fireEvent.mouseDown(square(from), { button: 2, ...modifiers });
    fireEvent.mouseOver(square(to), { buttons: 2, ...modifiers });
    fireEvent.mouseUp(square(to), { button: 2, ...modifiers });
  }

  
  function arrowStroke(id: string): string | null {
    return document.querySelector(`[data-arrow="${id}"] path`)?.getAttribute('stroke') ?? null;
  }

  it('рисуется нашим слоем: прямая линия и треугольник, без маркера библиотеки', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    dragRight('e2', 'e4');

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();
    expect(document.querySelector('[data-arrow="e2-e4"] polygon')).not.toBeNull();
    expect(arrowStroke('e2-e4')).toBe(ARROW_COLORS.success);
    expect(document.querySelector('svg path[marker-end]')).toBeNull();
  });

  it('ход коня тоже рисуется прямой стрелкой', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    dragRight('g1', 'f3');

    
    expect(document.querySelector('[data-arrow="g1-f3"]')).not.toBeNull();
  });

  it('пока ведут стрелку, её видно, а отпущенная мимо доски — не остаётся', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    fireEvent.mouseDown(square('e2'), { button: 2 });
    fireEvent.mouseOver(square('e4'), { buttons: 2 });

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();

    
    fireEvent.mouseUp(window);

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).toBeNull();
  });

  it('цвет задают модификаторы правого нажатия — как у кругов', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    dragRight('e2', 'e4', { shiftKey: true });

    
    expect(arrowStroke('e2-e4')).toBe(ARROW_COLORS.primary);
  });

  it('повторный жест снимает стрелку, а не рисует вторую', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    dragRight('e2', 'e4');

    
    dragRight('e2', 'e4');

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).toBeNull();
  });

  it('после нарисованной стрелки правый клик не ставит круг', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    dragRight('e2', 'e4');
    fireEvent.contextMenu(square('e4'));

    
    expect(squareLayer('e4').style.boxShadow).not.toContain(ARROW_COLORS.success);
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();

    
    fireEvent.contextMenu(square('d5'));

    
    expect(squareLayer('d5').style.boxShadow).toContain(ARROW_COLORS.success);
  });

  it('левый клик по доске снимает нарисованные стрелки', () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    dragRight('e2', 'e4');

    
    fireEvent.click(square('e2'));

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).toBeNull();
  });

  it('после хода разметка не переезжает на новую позицию', () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);
    dragRight('e2', 'e4');
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();

    
    rerender(
      <InteractiveBoard fen="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1" />,
    );

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).toBeNull();
  });

  it('выключенное рисование гасит и жесты стрелками', () => {
    
    act(() => useBoardExtrasStore.setState({ drawing: false }));
    render(<InteractiveBoard fen={START_FEN} />);

    
    dragRight('e2', 'e4');

    
    expect(document.querySelector('[data-arrow]')).toBeNull();
  });
});

describe('Доска: стрелки политики', () => {
  it('рисуются прямыми своим слоем: линия и треугольник, а не маркер библиотеки', () => {
    
    render(
      <InteractiveBoard
        fen={START_FEN}
        arrows={[{ startSquare: 'g1', endSquare: 'f3', color: ARROW_COLORS.success }]}
      />,
    );

    
    const arrow = document.querySelector('[data-arrow="g1-f3"]');
    expect(arrow).not.toBeNull();

    
    
    const shaft = arrow?.querySelector('path');
    expect(Number(shaft?.getAttribute('stroke-width'))).toBeCloseTo(ARROW_SHAFT_WIDTH, 5);
    
    expect(shaft?.getAttribute('stroke')).toBe(ARROW_COLORS.success);

    
    
    expect(arrow?.querySelector('polygon')).not.toBeNull();
    expect(document.querySelector('svg path[marker-end]')).toBeNull();
  });
});


function boardLayer(): HTMLElement {
  const board = document.querySelector<HTMLElement>('[data-board]');
  const layer = board?.firstElementChild;
  if (!(layer instanceof HTMLElement)) throw new Error('Внутреннего слоя доски нет');
  return layer;
}

describe('Доска: анимации движения фигур', () => {
  
  const CAPTURE_FEN = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
  const AFTER_CAPTURE = 'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';

  it('съеденная фигура гаснет на время хода, а потом клетка чистая', () => {
    
    vi.useFakeTimers();
    const { rerender, unmount } = render(<InteractiveBoard fen={CAPTURE_FEN} />);

    
    rerender(<InteractiveBoard fen={AFTER_CAPTURE} />);

    
    const faded = squareLayer('d5').style;
    expect(Number(faded.opacity)).toBe(CAPTURE_FADE_OPACITY);
    expect(faded.transition).toContain('opacity');
    expect(faded.transition).toContain(`${BOARD_ANIMATION_MS}ms`);

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS + 10);
    });

    
    expect(squareLayer('d5').style.opacity).toBe('');
    unmount();
    vi.useRealTimers();
  });

  it('шаг назад — ход наоборот: едет фигура, а доска не мигает', () => {
    
    const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
    vi.useFakeTimers();
    const { rerender, unmount } = render(<InteractiveBoard fen={afterE4} />);

    
    rerender(<InteractiveBoard fen={START_FEN} />);

    
    expect(boardLayer().style.animation).toBe('');
    expect(squareLayer('e2').style.opacity).toBe('');
    
    expect(squareLayer('e4').querySelector('[data-piece]')).not.toBeNull();

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS + 10);
    });

    
    expect(squareLayer('e2').querySelector('[data-piece]')).not.toBeNull();
    unmount();
    vi.useRealTimers();
  });

  it('тихий ход ничего не гасит', () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);

    
    rerender(
      <InteractiveBoard fen="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1" />,
    );

    
    expect(squareLayer('e4').style.opacity).toBe('');
    expect(squareLayer('e2').style.opacity).toBe('');
  });

  it('переход к другой позиции собирает доску заново — без перелёта фигур и вспышки', () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);
    boardLayer().dataset.probe = 'открыта';
    expect(boardLayer().style.animation).toBe('');

    
    rerender(<InteractiveBoard fen="7k/5Q2/6K1/8/8/8/8/8 w - - 0 1" />);

    
    
    expect(boardLayer().dataset.probe).toBeUndefined();

    
    
    expect(boardLayer().style.animation).toBe('');
    expect(squareLayer('f7').querySelector('[data-piece]')).not.toBeNull();
  });

  it('при системном «меньше движения» ходы и переходы ставятся мгновенно', () => {
    
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    try {
      const { rerender } = render(<InteractiveBoard fen={CAPTURE_FEN} />);

      
      rerender(<InteractiveBoard fen={AFTER_CAPTURE} />);
      rerender(<InteractiveBoard fen="7k/5Q2/6K1/8/8/8/8/8 w - - 0 1" />);

      
      expect(squareLayer('d5').style.opacity).toBe('');
      expect(boardLayer().style.animation).toBe('');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Доска: звук хода', () => {
  
  const CAPTURE_FEN = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
  const AFTER_CAPTURE = 'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';

  
  class StubAudio {
    static played: string[] = [];
    src: string;
    volume = 1;
    muted = false;
    ended = false;
    paused = true;
    preload = '';
    currentTime = 0;

    constructor(src: string) {
      this.src = src;
    }

    play(): Promise<void> {
      StubAudio.played.push(this.src);
      return Promise.resolve();
    }

    pause(): void {
      this.paused = true;
    }
  }

  
  
  beforeEach(() => {
    StubAudio.played = [];
    resetBoardSounds();
  });

  it('любая доска звучит сама: ход и взятие слышно без участия экрана', () => {
    
    vi.stubGlobal('Audio', StubAudio);

    try {
      const { rerender } = render(<InteractiveBoard fen={CAPTURE_FEN} />);

      
      rerender(<InteractiveBoard fen={AFTER_CAPTURE} />);

      
      expect(StubAudio.played).toEqual(['/sounds/capture.aac']);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Доска: фигуры говорят по-русски', () => {
  
  function pieces(): HTMLElement[] {
    return Array.from(document.querySelectorAll('[data-board] [aria-roledescription="draggable"]'));
  }

  
  function pieceAt(squareId: string): HTMLElement | null {
    return square(squareId).querySelector('[aria-roledescription="draggable"]');
  }

  it('каждая фигура названа: «Ладья белых, a1» вместо безымянной кнопки', async () => {
    
    render(<InteractiveBoard fen={START_FEN} />);

    
    await waitFor(() => expect(pieces()).toHaveLength(32));
    await waitFor(() => expect(pieceAt('a1')?.getAttribute('aria-label')).toBe('Ладья белых, a1'));
    expect(pieceAt('e8')?.getAttribute('aria-label')).toBe('Король чёрных, e8');
    expect(pieces().filter((piece) => !piece.getAttribute('aria-label'))).toEqual([]);
  });

  it('описывает фигуры наша русская инструкция, а не английская dnd-kit', async () => {
    
    render(<InteractiveBoard fen={START_FEN} />);
    await waitFor(() => expect(pieces().length).toBe(32));
    await waitFor(() =>
      expect(pieces()[0]?.getAttribute('aria-describedby')).not.toBe('dnd-chessboard'),
    );
    const described = new Set(pieces().map((piece) => piece.getAttribute('aria-describedby')));

    
    expect(described.size).toBe(1);
    const hintId = [...described][0];
    expect(document.getElementById(hintId ?? '')?.textContent).toBe(STR.board.dragHint);
    
    expect(STR.board.dragHint).not.toMatch(/[A-Za-z]/);
  });

  it('имя переезжает вместе с фигурой: после хода координата верная', async () => {
    
    const { rerender } = render(<InteractiveBoard fen={START_FEN} />);
    await waitFor(() => expect(pieceAt('e2')?.getAttribute('aria-label')).toBe('Пешка белых, e2'));

    
    rerender(<InteractiveBoard fen="rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1" />);

    
    await waitFor(() => expect(pieceAt('e4')?.getAttribute('aria-label')).toBe('Пешка белых, e4'));
    expect(pieceAt('e2')).toBeNull();
  });
});
