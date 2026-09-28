import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Figure } from '@/components/ui/figure';
import { DIVIDER_ROW, LIST_ROW, LIST_ROW_WRAP } from '@/components/ui/list-row';
import { STR } from '@/ui/strings';
import {
  SkeletonButton,
  SkeletonCard,
  SkeletonChart,
  SkeletonChips,
  SkeletonFigure,
  SkeletonLine,
  SkeletonLines,
  SkeletonRadar,
  SkeletonRows,
  SkeletonStatus,
  SkeletonText,
  SkeletonTiles,
} from './skeletons';




function textClasses(el: Element | null): string[] {
  if (!el) return [];
  return [...el.querySelectorAll('span')]
    .filter((span) => span.className.includes('invisible'))
    .map((span) => span.className);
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
    expect(container.querySelectorAll('div[aria-hidden="true"]').length).toBeGreaterThan(0);
  });
});

describe('Заглушки: один в один с настоящим блоком', () => {
  it('метрика берёт кегль значения и подпись у `Figure`', () => {
    
    const real = render(<Figure value="1500" label={STR.stats.labels.streak} size="lg" />);
    const realText = [...real.container.querySelectorAll('span')].map((span) => span.className);
    const skeleton = render(<SkeletonFigure size="lg" />);

    
    
    const tokens = (cls: string) =>
      new Set(cls.split(' ').filter((token) => token && token !== 'invisible'));
    const skeletonValue = tokens(textClasses(skeleton.container)[0] ?? '');
    const realValue = tokens(realText[0] ?? '');
    
    expect([...skeletonValue].filter((token) => !realValue.has(token))).toEqual([]);
    expect([...realValue].filter((token) => !skeletonValue.has(token))).toEqual(['text-ink']);
    
    expect(skeletonValue.has('text-[1.75rem]')).toBe(true);
    const skeletonLabel = tokens(textClasses(skeleton.container)[1] ?? '');
    const realLabel = tokens(realText[1] ?? '');
    expect([...skeletonLabel].every((token) => realLabel.has(token))).toBe(true);
    
    expect(skeleton.container.firstElementChild?.className).toBe(
      real.container.firstElementChild?.className,
    );
  });

  it('строка списка берёт коробку у настоящей строки', () => {
    
    const plain = render(<SkeletonRows rows={1} />);
    const wrap = render(<SkeletonRows rows={1} wrap />);
    const divider = render(<SkeletonRows rows={1} divider />);

    
    const rowOf = (container: HTMLElement) =>
      container.firstElementChild?.firstElementChild?.className;
    expect(rowOf(plain.container)).toBe(LIST_ROW);
    expect(rowOf(wrap.container)).toBe(LIST_ROW_WRAP);
    expect(rowOf(divider.container)).toBe(DIVIDER_ROW);
  });

  it('график держит пропорцию настоящей канвы, многогранник — квадрат', () => {
    
    const chart = render(<SkeletonChart />);
    const radar = render(<SkeletonRadar />);

    
    const chartClass = chart.container.querySelector('div')?.className ?? '';
    expect(chartClass).toContain('aspect-[320/120]');
    expect(chartClass).toContain('w-full');
    const radarClass = radar.container.querySelector('div')?.className ?? '';
    expect(radarClass).toContain('aspect-square');
    expect(radarClass).toContain('max-w-[300px]');
  });

  it('карточка и плитка собираются из настоящего `Card`', () => {
    
    const card = render(<SkeletonCard lines={2} />);
    const tiles = render(<SkeletonTiles count={1} />);

    
    const cardBox = card.container.querySelector('div');
    expect(cardBox?.className).toContain('rounded-lg');
    expect(cardBox?.className).toContain('border-border');
    expect(cardBox?.className).toContain('bg-surface');
    
    expect(tiles.container.querySelector('ul')?.className).toContain('lg:grid-cols-3');
    expect(tiles.container.querySelector('li')).not.toBeNull();
  });

  it('кнопка и чипы держат высоту настоящих элементов', () => {
    
    const button = render(<SkeletonButton />);
    const chips = render(<SkeletonChips count={2} />);

    
    expect(button.container.firstElementChild?.className).toContain('h-8');
    expect(chips.container.firstElementChild?.firstElementChild?.className).toContain('min-h-11');
  });
});

describe('Заглушки: строки текста', () => {
  it('высоту строки задаёт кегль настоящего текста, а не число в пикселях', () => {
    
    const title = render(<SkeletonText textClass="text-[15px] leading-tight" />);

    
    const span = title.container.querySelector('span');
    expect(span?.className).toContain('text-[15px]');
    expect(span?.className).toContain('leading-tight');
    expect(span?.className).toContain('invisible');
  });

  it('строка тянется по ширине блока, абзац заканчивается короткой строкой', () => {
    
    const line = render(<SkeletonLine />);
    const lines = render(<SkeletonLines count={3} />);

    
    expect(line.container.firstElementChild?.className).toContain('w-full');
    const boxes = [...(lines.container.firstElementChild?.children ?? [])];
    expect(boxes).toHaveLength(3);
    expect(boxes[2]?.className).toContain('w-2/3');
  });
});
