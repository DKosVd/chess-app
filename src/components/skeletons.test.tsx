import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Figure } from '@/components/ui/figure';
import { DIVIDER_ROW, LIST_ROW, LIST_ROW_WRAP, RANK_ROW } from '@/components/ui/list-row';
import { STR } from '@/ui/strings';
import {
  SkeletonButton,
  SkeletonCard,
  SkeletonChart,
  SkeletonChips,
  SkeletonFigure,
  SkeletonIconButton,
  SkeletonLine,
  SkeletonLines,
  SkeletonMeter,
  SkeletonPositionTiles,
  SkeletonRadar,
  SkeletonStatus,
  SkeletonText,
  SkeletonTiles,
  SkeletonVideo,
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
        <SkeletonPositionTiles count={1} />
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
    
    expect(LIST_ROW).toContain('rounded-md border border-border bg-surface px-3 py-2');
    expect(LIST_ROW_WRAP).toBe(`${LIST_ROW} flex-wrap`);
    expect(DIVIDER_ROW).toContain('last:border-b-0');
    expect(RANK_ROW).toContain('grid-cols-[1.75rem_1fr_auto]');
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

  it('полоса обложки в карточке курса — та же пропорция, что у настоящей', () => {
    
    const tiles = render(<SkeletonTiles count={1} band />);

    
    
    const card = tiles.container.querySelector('li > div');
    const band = card?.firstElementChild;
    expect(band?.className).toContain('aspect-video');
    expect(band?.className).toContain('bg-surface-2');
    expect(band?.className).toContain('border-b');
    expect(card?.className).toContain('overflow-hidden');
    
    expect(render(<SkeletonTiles count={1} />).container.querySelector('.aspect-video')).toBeNull();
  });

  it('кнопка, иконочная кнопка и шкала держат размеры настоящих элементов', () => {
    
    const button = render(<SkeletonButton />);
    const icon = render(<SkeletonIconButton />);
    const meter = render(<SkeletonMeter />);
    const chips = render(<SkeletonChips count={2} />);

    
    expect(button.container.firstElementChild?.className).toContain('h-8');
    expect(icon.container.firstElementChild?.className).toContain('size-8');
    const meterClass = meter.container.firstElementChild?.firstElementChild?.className ?? '';
    expect(meterClass).toContain('h-1.5');
    expect(chips.container.firstElementChild?.firstElementChild?.className).toContain('min-h-11');
  });

  it('кнопка берёт высоту там же, где её берёт `Button`: h-8 у sm, h-10 у default', () => {
    
    const main = render(<SkeletonButton size="default" />);
    const secondary = render(<SkeletonButton size="sm" />);

    
    expect(main.container.firstElementChild?.className).toContain('h-10');
    expect(secondary.container.firstElementChild?.className).toContain('h-8');
  });

  it('чипы принимают вид своей поверхности, а плитки — номер задачи', () => {
    
    const chips = render(<SkeletonChips count={3} itemClass="h-8 w-24 rounded-md" />);
    const tiles = render(<SkeletonPositionTiles count={1} badge />);

    
    const items = [...(chips.container.firstElementChild?.children ?? [])];
    expect(items).toHaveLength(3);
    expect(items[0]?.className).toContain('h-8');
    expect(tiles.container.querySelector('div[class*="top-2 left-2"]')).not.toBeNull();
  });

  it('видео — та же плита плеера, а не пульсирующая полоса', () => {
    
    const video = render(<SkeletonVideo />);

    
    const plate = video.container.firstElementChild;
    expect(plate?.className).toContain('aspect-video');
    expect(plate?.className).toContain('bg-surface-3');
    expect(plate?.className).not.toContain('animate-pulse');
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
