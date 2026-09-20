import { describe, expect, it } from 'vitest';
import { drillKindPath } from '@/api/drills';
import {
  DRILL_FILTER_MAX_LENGTH,
  canStorm,
  drillKindHref,
  drillRunHref,
  normalizeDrillQuery,
  parseDrillFilter,
  parseDrillKind,
  parseDrillMode,
  stormTimeLimitSeconds,
} from './constants';


describe('Дриллы: вид в адресе', () => {
  it('строит путь API в нижнем регистре', () => {
    expect(drillKindPath('INTUITION')).toBe('intuition');
    expect(drillKindPath('QUIET')).toBe('quiet');
  });

  it('ссылки экранов несут вид нижним регистром', () => {
    expect(drillKindHref('INTUITION')).toBe('/drills/intuition');
    expect(drillRunHref('INTUITION', 'storm')).toBe('/drills/intuition/run?drillMode=storm');
  });

  it('разбирает вид из пути в любом регистре', () => {
    expect(parseDrillKind('intuition')).toBe('INTUITION');
    expect(parseDrillKind('INTUITION')).toBe('INTUITION');
    expect(parseDrillKind('Quiet')).toBe('QUIET');
  });

  it('не принимает `STORM` (наследие) и мусор', () => {
    expect(parseDrillKind('storm')).toBeNull();
    expect(parseDrillKind('sicilian')).toBeNull();
    expect(parseDrillKind(undefined)).toBeNull();
  });

  it('спринт доступен всем видам, кроме GUESS', () => {
    expect(canStorm('INTUITION')).toBe(true);
    expect(canStorm('QUIET')).toBe(true);
    expect(canStorm('GUESS')).toBe(false);
  });

  it('лимит времени спринта есть только у «Интуиции»', () => {
    expect(stormTimeLimitSeconds('INTUITION')).toBe(180);
    expect(stormTimeLimitSeconds('QUIET')).toBeNull();
  });
});

describe('Дриллы: режим из query', () => {
  it('storm — только для видов со спринтом', () => {
    expect(parseDrillMode('INTUITION', '?drillMode=storm')).toBe('storm');
    expect(parseDrillMode('GUESS', '?drillMode=storm')).toBe('single');
  });

  it('без параметра и с мусором — одна карточка', () => {
    expect(parseDrillMode('INTUITION', '')).toBe('single');
    expect(parseDrillMode('INTUITION', '?drillMode=double')).toBe('single');
  });
});

describe('Дриллы: фильтр пула в адресе', () => {
  it('без фильтра в ссылке только режим', () => {
    
    expect(drillRunHref('INTUITION', 'single')).toBe('/drills/intuition/run?drillMode=single');
  });

  it('фильтр уносится в ссылку и возвращается из неё', () => {
    
    const filter = { q: 'славянская карлсен' };

    
    const href = drillRunHref('GUESS', 'single', filter);
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(href.startsWith('/drills/guess/run?')).toBe(true);
    expect(parsed).toEqual(filter);
  });

  it('пробелы и пустое значение — это «фильтра нет»', () => {
    expect(parseDrillFilter('?q=%20%20')).toEqual({ q: undefined });
    expect(parseDrillFilter('?q=+Карпов+')).toEqual({ q: 'Карпов' });
    
    expect(parseDrillFilter('?opening=итальянская&player=Алехин')).toEqual({ q: undefined });
  });

  it('строка нормализуется: края и двойные пробелы не создают разных ссылок', () => {
    
    expect(normalizeDrillQuery('  QGD   Карпов ')).toBe('QGD Карпов');
    expect(normalizeDrillQuery(' '.repeat(5))).toBeUndefined();
    expect(drillRunHref('INTUITION', 'single', { q: '  QGD  ' })).toBe(
      drillRunHref('INTUITION', 'single', { q: 'QGD' }),
    );
  });

  it('слишком длинный фильтр обрезается до предела', () => {
    
    const raw = 'а'.repeat(DRILL_FILTER_MAX_LENGTH + 20);

    
    expect(normalizeDrillQuery(raw)).toHaveLength(DRILL_FILTER_MAX_LENGTH);
    const href = drillRunHref('INTUITION', 'single', { q: raw });
    expect(parseDrillFilter(href.slice(href.indexOf('?'))).q).toHaveLength(DRILL_FILTER_MAX_LENGTH);
  });
});
