import { describe, expect, it } from 'vitest';
import { drillKindPath } from '@/api/drills';
import {
  DRILL_FILTER_MAX_LENGTH,
  canStorm,
  drillFilterText,
  drillSetupHref,
  drillRunHref,
  hasDrillFilter,
  normalizeDrillFamily,
  normalizeDrillFen,
  normalizeDrillOpening,
  normalizeDrillPlayer,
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

  it('семья дебюта уезжает в ссылку как имя и возвращается из неё', () => {
    
    const filter = { family: 'Sicilian Defense' };

    
    const href = drillRunHref('GUESS', 'single', filter);
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(href.startsWith('/drills/guess/run?')).toBe(true);
    expect(href).toContain('family=Sicilian+Defense');
    expect(parsed).toEqual(filter);
  });

  it('вариант дебюта — отдельное поле с точным именем', () => {
    const href = drillRunHref('INTUITION', 'single', { opening: '  Italiano  ' });

    
    expect(parseDrillFilter(href.slice(href.indexOf('?')))).toEqual({ opening: 'Italiano' });
    expect(parseDrillFilter('?opening=%20%20')).toEqual({});
  });

  it('точный игрок едет отдельным полем и переживает круг «адрес → фильтр»', () => {
    
    const href = drillRunHref('INTUITION', 'single', { player: '  Карпов,  Анатолий ' });

    
    expect(href).toContain(new URLSearchParams({ player: 'Карпов, Анатолий' }).toString());
    expect(parseDrillFilter(href.slice(href.indexOf('?')))).toEqual({
      player: 'Карпов, Анатолий',
    });
    
    expect(parseDrillFilter('?player=%20%20')).toEqual({});
  });

  it('поисковых q/eco и соперника контракт больше не знает — ссылка их не читает', () => {
    
    
    expect(parseDrillFilter('?q=Карпов')).toEqual({});
    expect(parseDrillFilter('?eco=B90')).toEqual({});
    expect(parseDrillFilter('?opponent=Карпов')).toEqual({});
  });

  it('фильтр называется словами: дебют, игрок, сторона', () => {
    
    expect(drillFilterText({ family: 'Sicilian Defense', player: 'Карлсен, Магнус' })).toBe(
      'Sicilian Defense · Карлсен, Магнус',
    );
    expect(drillFilterText({})).toBe('');
  });

  it('сторона едет сразу за режимом и называется словами первой', () => {
    
    const href = drillRunHref('INTUITION', 'storm', { color: 'b' });

    
    expect(href).toBe('/drills/intuition/run?drillMode=storm&color=b');
    expect(parseDrillFilter(href.slice(href.indexOf('?')))).toEqual({ color: 'b' });

    
    
    expect(parseDrillFilter('?color=WHITE')).toEqual({});
    expect(parseDrillFilter('?color=чёрные')).toEqual({});
    expect(parseDrillFilter('?color=W')).toEqual({ color: 'w' });

    
    
    expect(drillFilterText({ color: 'b', family: 'QGD' })).toBe('за чёрных · QGD');
    
    expect(parseDrillFilter('?color=')).toEqual({});
    expect(hasDrillFilter({})).toBe(false);
    expect(hasDrillFilter({ color: 'b' })).toBe(true);
  });

  it('строка нормализуется: края и двойные пробелы не создают разных ссылок', () => {
    
    expect(normalizeDrillFamily('  Sicilian   Defense ')).toBe('Sicilian Defense');
    expect(normalizeDrillFamily(' '.repeat(5))).toBeUndefined();
    expect(drillRunHref('INTUITION', 'single', { family: '  QGD  ' })).toBe(
      drillRunHref('INTUITION', 'single', { family: 'QGD' }),
    );
  });

  it('слишком длинное имя обрезается до предела', () => {
    
    const raw = 'а'.repeat(DRILL_FILTER_MAX_LENGTH + 20);

    
    expect(normalizeDrillPlayer(raw)).toHaveLength(DRILL_FILTER_MAX_LENGTH);
    const href = drillRunHref('INTUITION', 'single', { player: raw });
    expect(parseDrillFilter(href.slice(href.indexOf('?'))).player).toHaveLength(
      DRILL_FILTER_MAX_LENGTH,
    );
  });
});

describe('Дриллы: условия пула из контракта — дебют, итог, позиция', () => {
  it('семья и вариант нормализуются одинаково: это точные имена', () => {
    expect(normalizeDrillFamily('  Sicilian  Defense ')).toBe('Sicilian Defense');
    expect(normalizeDrillOpening('  Sicilian  Defense:  Najdorf ')).toBe(
      'Sicilian Defense: Najdorf',
    );
    expect(normalizeDrillOpening('   ')).toBeUndefined();
    expect(normalizeDrillFamily(null)).toBeUndefined();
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

  it('фильтр из адреса собирает все условия и переживает круговой рейс', () => {
    
    const filter = {
      color: 'b' as const,
      family: 'Sicilian Defense',
      opening: 'Sicilian Defense: Najdorf Variation',
      player: 'Карлсен, Магнус',
      result: 'WIN' as const,
      fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
    };

    
    const href = drillRunHref('GUESS', 'single', filter);
    const parsed = parseDrillFilter(href.slice(href.indexOf('?')));

    
    expect(parsed).toEqual(filter);
    expect(hasDrillFilter(parsed)).toBe(true);
  });

  it('условия словами: дебют по имени, позиция — без FEN в подписи', () => {
    
    expect(
      drillFilterText({
        color: 'w',
        family: 'Sicilian Defense',
        opening: 'Sicilian Defense: Najdorf Variation',
        result: 'WIN',
      }),
    ).toBe('за белых · Sicilian Defense · Sicilian Defense: Najdorf Variation · победа');
    expect(drillFilterText({ opening: 'Найдорф' })).toBe('Найдорф');
    expect(drillFilterText({ fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1' })).toBe(
      'позиция из партии',
    );
  });
});
