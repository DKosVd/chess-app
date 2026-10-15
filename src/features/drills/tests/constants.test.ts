import { describe, expect, it } from 'vitest';
import { drillKindPath } from '@/api/drills';
import {
  DRILL_FILTER_MAX_LENGTH,
  canStorm,
  drillFilterText,
  drillSetupHref,
  drillRunHref,
  hasDrillFilter,
  normalizeDrillFen,
  normalizeDrillOpening,
  normalizeDrillOpponent,
  normalizeDrillQuery,
  normalizeDrillResult,
  parseDrillFilter,
  parseDrillKind,
  parseDrillMode,
  stormTimeLimitSeconds,
} from '@/features/drills/constants';


describe('Дриллы: вид в адресе', () => {
  it('строит путь API в нижнем регистре', () => {
    expect(drillKindPath('INTUITION')).toBe('intuition');
    expect(drillKindPath('QUIET')).toBe('quiet');
  });

  it('ссылки экранов несут вид нижним регистром', () => {
    expect(drillSetupHref('INTUITION')).toBe('/drills/intuition/run?drillMode=single&setup=1');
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
    expect(parseDrillFilter('?q=%20%20')).toEqual({});
    expect(parseDrillFilter('?q=+Карпов+')).toEqual({ q: 'Карпов' });
    
    expect(parseDrillFilter('?opening=итальянская')).toEqual({ opening: 'итальянская' });
  });

  it('точный игрок едет отдельным полем и переживает круг «адрес → фильтр»', () => {
    
    
    
    const href = drillRunHref('INTUITION', 'single', { player: '  Карпов,  Анатолий ' });

    
    expect(href).toContain(new URLSearchParams({ player: 'Карпов, Анатолий' }).toString());
    expect(parseDrillFilter(href.slice(href.indexOf('?')))).toEqual({
      player: 'Карпов, Анатолий',
    });
    
    expect(parseDrillFilter('?player=%20%20')).toEqual({});
  });

  it('семья ECO едет отдельным полем и нормализуется', () => {
    
    const href = drillRunHref('INTUITION', 'single', { eco: ' b90 ' });
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(href).toContain('eco=B90');
    expect(parsed).toEqual({ eco: 'B90' });
  });

  it('не код и неполный код — это «семьи нет», а не пустой поиск', () => {
    
    
    expect(parseDrillFilter('?eco=B9')).toEqual({});
    expect(parseDrillFilter('?eco=испанская')).toEqual({});
    expect(parseDrillFilter('?eco=B9X')).toEqual({});
  });

  it('фильтр называется словами: поиск и семья через точку', () => {
    
    expect(drillFilterText({ q: 'Карпов', eco: 'B90' })).toBe('Карпов · Сицилианская: Найдорф');
    expect(drillFilterText({ eco: 'A00' })).toBe('A00');
    expect(drillFilterText({})).toBe('');
  });

  it('сторона едет сразу за режимом и называется словами первой', () => {
    
    const href = drillRunHref('INTUITION', 'storm', { color: 'b' });

    
    expect(href).toBe('/drills/intuition/run?drillMode=storm&color=b');
    expect(parseDrillFilter(href.slice(href.indexOf('?')))).toEqual({ color: 'b' });

    
    
    expect(parseDrillFilter('?color=WHITE')).toEqual({});
    expect(parseDrillFilter('?color=чёрные')).toEqual({});
    expect(parseDrillFilter('?color=W')).toEqual({ color: 'w' });

    
    
    expect(drillFilterText({ color: 'b', q: 'Карпов' })).toBe('за чёрных · Карпов');
    
    expect(parseDrillFilter('?color=')).toEqual({});
    expect(hasDrillFilter({})).toBe(false);
    expect(hasDrillFilter({ color: 'b' })).toBe(true);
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

describe('Дриллы: условия пула из контракта — дебют, соперник, итог, позиция', () => {
  it('название дебюта — подстрока: края и пробелы схлопываются', () => {
    expect(normalizeDrillOpening('  Найдорф  ')).toBe('Найдорф');
    expect(normalizeDrillOpening('QGD:  вариация')).toBe('QGD: вариация');
    expect(normalizeDrillOpening('   ')).toBeUndefined();
  });

  it('соперник нормализуется как игрок: имя уходит точным совпадением', () => {
    expect(normalizeDrillOpponent('  Карпов,  Анатолий ')).toBe('Карпов, Анатолий');
    expect(normalizeDrillOpponent('')).toBeUndefined();
  });

  it('итог принимается только контрактный: остальное — «не задан»', () => {
    expect(normalizeDrillResult('win')).toBe('WIN');
    expect(normalizeDrillResult(' LOSS ')).toBe('LOSS');
    expect(normalizeDrillResult('DRAW')).toBe('DRAW');
    
    expect(normalizeDrillResult('MAYBE')).toBeUndefined();
    expect(normalizeDrillResult(null)).toBeUndefined();
  });

  it('позиция проверяется chess.js и приводится к канонической записи', () => {
    
    expect(normalizeDrillFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq -')).toBe(
      'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    );
    
    expect(normalizeDrillFen('не позиция')).toBeUndefined();
    expect(normalizeDrillFen('  ')).toBeUndefined();
  });

  it('фильтр из адреса собирает все восемь условий и переживает круговой рейс', () => {
    
    const filter = {
      color: 'b' as const,
      q: 'славянская',
      eco: 'B90',
      opening: 'Найдорф',
      player: 'Карлсен, Магнус',
      opponent: 'Карпов, Анатолий',
      result: 'WIN' as const,
      fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    };

    
    const href = drillRunHref('GUESS', 'single', filter);
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(parsed).toEqual(filter);
    expect(hasDrillFilter(parsed)).toBe(true);
  });

  it('условия словами: соперник назван, позиция — без FEN в подписи', () => {
    
    expect(drillFilterText({ color: 'w', opponent: 'Карпов, Анатолий', result: 'WIN' })).toBe(
      'за белых · соперник: Карпов, Анатолий · победа',
    );
    expect(drillFilterText({ opening: 'Найдорф' })).toBe('Найдорф');
    expect(drillFilterText({ fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1' })).toBe(
      'позиция из партии',
    );
  });
});
