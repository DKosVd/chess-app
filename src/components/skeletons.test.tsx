import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import {
  SkeletonCard,
  SkeletonChart,
  SkeletonChips,
  SkeletonFigure,
  SkeletonFigures,
  SkeletonLine,
  SkeletonLines,
  SkeletonRadar,
  SkeletonRows,
  SkeletonStatus,
  SkeletonTiles,
} from './skeletons';




function shapes(container: HTMLElement): Element[] {
  return [...container.querySelectorAll('div[aria-hidden="true"]')];
}

describe('Заглушки: обёртка состояния', () => {
  it('объявляет загрузку и скрывает от скринридера формы', () => {
    
    const { container } = render(
      <SkeletonStatus>
        <SkeletonRows rows={2} />
      </SkeletonStatus>,
    );

    
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
    expect(shapes(container).length).toBeGreaterThan(0);
  });
});

describe('Заглушки: формы', () => {
  it('строка текста и абзац: последняя строка короче', () => {
    
    const { container } = render(<SkeletonLines count={3} />);

    
    const lines = shapes(container);
    expect(lines).toHaveLength(3);
    expect(lines[2]?.className).toContain('w-2/3');
  });

  it('число с подписью и сетка чисел', () => {
    
    const single = render(<SkeletonFigure />);
    const grid = render(<SkeletonFigures count={5} />);

    
    expect(shapes(single.container)).toHaveLength(2);
    expect(shapes(grid.container)).toHaveLength(10);
  });

  it('строки списка: подпись и значение в каждой строке', () => {
    
    const { container } = render(<SkeletonRows rows={3} />);

    
    expect(shapes(container)).toHaveLength(6);
  });

  it('график и радиальная диаграмма держат свою высоту и форму', () => {
    
    const chart = render(<SkeletonChart />);
    const radar = render(<SkeletonRadar />);

    
    expect(shapes(chart.container)[0]?.className).toContain('h-[120px]');
    expect(shapes(radar.container)[0]?.className).toContain('rounded-full');
  });

  it('карточка, плитки каталога и легенда переключателей — цели по 44px', () => {
    
    const card = render(<SkeletonCard lines={2} />);
    const tiles = render(<SkeletonTiles count={3} />);
    const chips = render(<SkeletonChips count={2} />);

    
    expect(shapes(card.container)).toHaveLength(4);
    expect(shapes(tiles.container)).toHaveLength(9);
    
    const chip = shapes(chips.container)[0];
    expect(chip?.className).toContain('h-11');
  });

  it('одиночная строка не тянется на всю ширину блока-заголовка', () => {
    
    const { container } = render(<SkeletonLine className="w-24" />);

    
    expect(shapes(container)[0]?.className).toContain('w-24');
    expect(shapes(container)[0]?.className).toContain('h-4');
  });
});
