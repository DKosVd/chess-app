import { describe, expect, it } from 'vitest';
import {
  matchingPlayerName,
  playerGamesText,
  playerSuggestionLabel,
} from '@/features/drills/utils/player-suggestions';



const SUGGESTIONS = [
  { name: 'Карпов, Анатолий', games: 12 },
  { name: 'Каспаров, Гарри', games: 1 },
];

describe('Подсказки игрока: что уходит в фильтр', () => {
  it('точное совпадение без учёта регистра даёт серверное написание имени', () => {
    
    expect(matchingPlayerName('карпов, анатолий', SUGGESTIONS)).toBe('Карпов, Анатолий');
    expect(matchingPlayerName('  Карпов, Анатолий ', SUGGESTIONS)).toBe('Карпов, Анатолий');
  });

  it('часть имени фильтром не становится: точного совпадения нет', () => {
    
    
    expect(matchingPlayerName('карл', SUGGESTIONS)).toBeUndefined();
  });

  it('пустое поле и пустой список — фильтра нет', () => {
    expect(matchingPlayerName('   ', SUGGESTIONS)).toBeUndefined();
    expect(matchingPlayerName('Карпов, Анатолий', [])).toBeUndefined();
  });
});

describe('Подписи подсказок', () => {
  it('число партий согласуется с существительным', () => {
    expect(playerGamesText(1)).toBe('1 партия');
    expect(playerGamesText(3)).toBe('3 партии');
    expect(playerGamesText(12)).toBe('12 партий');
    expect(playerGamesText(22)).toBe('22 партии');
    expect(playerGamesText(111)).toBe('111 партий');
  });

  it('подпись собирает имя и число: имя без числа не говорит, есть ли материал', () => {
    expect(playerSuggestionLabel({ name: 'Каспаров, Гарри', games: 1 })).toBe(
      'Каспаров, Гарри — 1 партия',
    );
  });
});
