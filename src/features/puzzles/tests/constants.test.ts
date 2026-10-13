import { describe, expect, it } from 'vitest';
import { BookOpen, Crown, Flag, Flame, Swords, Target, TrendingUp } from 'lucide-react';
import {
  PUZZLE_ANGLES,
  PUZZLE_GROUP_ICONS,
  PUZZLE_SECTION_ICONS,
  formatRatingDelta,
  openingLabel,
  parsePuzzleAngle,
  parsePuzzlePool,
  poolKey,
  poolLabel,
  poolRequest,
  puzzleRunHref,
  themeIcon,
  themeLabel,
} from '@/features/puzzles/constants';


describe('Константы блока пазлов', () => {
  it('порядок углов: mix первым (акцентная кнопка), endgame вторым', () => {
    
    expect(PUZZLE_ANGLES).toEqual(['mix', 'endgame']);
  });

  it('угол из пути читается в любом регистре', () => {
    expect(parsePuzzleAngle('endgame')).toBe('endgame');
    expect(parsePuzzleAngle('ENDGAME')).toBe('endgame');
  });

  it('чужой угол и пустой параметр — не угол (страница возьмёт угол по умолчанию)', () => {
    expect(parsePuzzleAngle('blitz')).toBeNull();
    expect(parsePuzzleAngle('')).toBeNull();
    expect(parsePuzzleAngle(undefined)).toBeNull();
  });

  it('ссылка прогона подставляет угол в путь', () => {
    expect(puzzleRunHref('mix')).toBe('/puzzles/mix');
    expect(puzzleRunHref('endgame')).toBe('/puzzles/endgame');
  });

  it('пул из пути: углы, тема `t-…` и дебют `o-…`', () => {
    expect(parsePuzzlePool('mix')).toEqual({ kind: 'angle', angle: 'mix' });
    expect(parsePuzzlePool('ENDGAME')).toEqual({ kind: 'angle', angle: 'endgame' });
    expect(parsePuzzlePool('t-fork')).toEqual({ kind: 'theme', token: 'fork' });
    expect(parsePuzzlePool('o-Sicilian_Defense')).toEqual({
      kind: 'opening',
      token: 'Sicilian_Defense',
    });
  });

  it('токен читается как есть (регистр значим), пустой префикс и мусор — не пул', () => {
    
    expect(parsePuzzlePool('t-mateIn2')).toEqual({ kind: 'theme', token: 'mateIn2' });
    expect(parsePuzzlePool('t-')).toBeNull();
    expect(parsePuzzlePool('blitz')).toBeNull();
    expect(parsePuzzlePool(undefined)).toBeNull();
  });

  it('токен с пробелом и апострофом переживает адрес и возвращается целым', () => {
    
    const pool = { kind: 'opening', token: "King's Indian" } as const;

    
    const segment = puzzleRunHref(pool).split('/').pop();

    
    expect(parsePuzzlePool(segment)).toEqual(pool);
  });

  it('пул и ключ пула совпадают с ответом сервера, а ссылка ведёт в адрес прогона', () => {
    
    expect(poolKey({ kind: 'angle', angle: 'mix' })).toBe('mix');
    expect(poolKey({ kind: 'theme', token: 'fork' })).toBe('t:fork');
    expect(poolKey({ kind: 'opening', token: 'Sicilian_Defense' })).toBe('o:Sicilian_Defense');
    expect(puzzleRunHref({ kind: 'theme', token: 'fork' })).toBe('/puzzles/t-fork');
    expect(puzzleRunHref({ kind: 'opening', token: 'Sicilian_Defense' })).toBe(
      '/puzzles/o-Sicilian_Defense',
    );
  });

  it('запрос по пулу: угол уходит углом, фильтр — темой/дебютом при mix', () => {
    expect(poolRequest({ kind: 'angle', angle: 'endgame' })).toEqual({
      angle: 'endgame',
      filter: {},
    });
    expect(poolRequest({ kind: 'theme', token: 'fork' })).toEqual({
      angle: 'mix',
      filter: { theme: 'fork' },
    });
    expect(poolRequest({ kind: 'opening', token: 'Sicilian_Defense' })).toEqual({
      angle: 'mix',
      filter: { opening: 'Sicilian_Defense' },
    });
  });

  it('подпись пула из ответа: углы — по-русски, тема — именем, дебют — переводом', () => {
    
    expect(poolLabel('mix')).toBe('Микс');
    expect(poolLabel('t:fork')).toBe('Вилка');
    expect(poolLabel('t:someRareMotif')).toBe('someRareMotif');
    expect(poolLabel('o:Sicilian_Defense')).toBe('Сицилианская защита');
    expect(poolLabel('o:Some_Rare_Opening')).toBe('Some Rare Opening');
    expect(poolLabel('t:fork|o:Sicilian_Defense')).toBe('Вилка · Сицилианская защита');
  });

  it('имена тем и дебютов берутся из локалей, а не из кода', () => {
    
    expect(themeLabel('fork')).toBe('Вилка');
    expect(themeLabel('pin')).toBe('Связка');
    expect(themeLabel('mateIn2')).toBe('Мат в 2');
    expect(themeLabel('someRareMotif')).toBe('someRareMotif');
  });

  it('дебют без перевода показывается читаемым токеном, а не пустой строкой', () => {
    expect(openingLabel('Italian_Game')).toBe('Итальянская партия');
    expect(openingLabel('Some_Rare_Opening')).toBe('Some Rare Opening');
    expect(openingLabel('unknown')).toBe('unknown');
  });

  it('рост рейтинга показывается со знаком плюс', () => {
    expect(formatRatingDelta(12)).toBe('+12');
  });

  it('падение рейтинга показывается типографским минусом', () => {
    
    expect(formatRatingDelta(-8)).toBe('\u22128');
  });

  it('нулевой и отсутствующий шаг показываются нулём, а не «-0»', () => {
    expect(formatRatingDelta(0)).toBe('0');
    expect(formatRatingDelta(null)).toBe('0');
    expect(formatRatingDelta(undefined)).toBe('0');
  });

  it('знак строки зависит от категории темы: мат, тактика, окончание', () => {
    
    expect(themeIcon('mateIn2')).toBe(Crown);
    expect(themeIcon('backRankMate')).toBe(Crown);
    expect(themeIcon('fork')).toBe(Swords);
    expect(themeIcon('sacrifice')).toBe(Swords);
    
    expect(themeIcon('promotion')).toBe(Swords);
    expect(themeIcon('zugzwang')).toBe(Swords);
    expect(themeIcon('kingsideAttack')).toBe(Swords);
    expect(themeIcon('pawnEndgame')).toBe(Flag);
  });

  it('фаза или класс партии получает нейтральный знак, а не пустоту', () => {
    
    
    
    expect(themeIcon('middlegame')).toBe(Target);
    expect(themeIcon('unknownTheme')).toBe(Target);
    expect(themeIcon('')).toBe(Target);
  });

  it('иконки секций и групп не пересекаются между собой', () => {
    
    expect(PUZZLE_SECTION_ICONS.recommend).toBe(TrendingUp);
    expect(PUZZLE_SECTION_ICONS.frequent).toBe(Flame);
    expect(PUZZLE_GROUP_ICONS.theme).toBe(Target);
    expect(PUZZLE_GROUP_ICONS.opening).toBe(BookOpen);
    expect(PUZZLE_SECTION_ICONS.recommend).not.toBe(PUZZLE_SECTION_ICONS.frequent);
  });
});
