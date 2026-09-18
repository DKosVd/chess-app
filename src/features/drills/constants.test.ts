import { describe, expect, it } from 'vitest';
import { drillKindPath } from '@/api/drills';
import {
  canStorm,
  drillKindHref,
  drillRunHref,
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

  it('оба поля фильтра уносятся в ссылку и возвращаются из неё', () => {
    
    const filter = { opening: 'итальянская', player: 'Алехин' };

    
    const href = drillRunHref('GUESS', 'single', filter);
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(parsed).toEqual(filter);
  });

  it('пробелы и пустые значения — это «фильтра нет»', () => {
    expect(parseDrillFilter('?opening=%20%20&player=')).toEqual({
      opening: undefined,
      player: undefined,
    });
    expect(parseDrillFilter('?player=+Карпов+')).toEqual({ opening: undefined, player: 'Карпов' });
  });
});
