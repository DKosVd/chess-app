import { describe, expect, it } from 'vitest';
import { FIGHT_MAX_PLIES } from '@/features/playground/constants';
import {
  readStoredFight,
  sanitizeFight,
  writeStoredFight,
} from '@/features/playground/hooks/fight-store';



describe('Бой из хранилища: нормализация', () => {
  it('мусор вместо боя читается как «боя нет»', () => {
    
    expect(sanitizeFight(null)).toBeNull();
    expect(sanitizeFight('nope')).toBeNull();
    expect(sanitizeFight(42)).toBeNull();
  });

  it('чужой босс, которого нет в ростере, не восстанавливается', () => {
    
    expect(sanitizeFight({ bossId: 'boss-from-extension', side: 'w', moves: [] })).toBeNull();
    expect(sanitizeFight({ side: 'w', moves: [] })).toBeNull();
  });

  it('сторона обязана быть `w` или `b`', () => {
    
    expect(sanitizeFight({ bossId: 'gosha-gambit', side: 'x', moves: [] })).toBeNull();
    expect(sanitizeFight({ bossId: 'gosha-gambit', moves: [] })).toBeNull();
  });

  it('ходы: только строки, с потолком длины; нет списка — пустая линия', () => {
    
    const fight = sanitizeFight({
      bossId: 'cyclop-22',
      side: 'b',
      moves: ['e2e4', 42, null, ...Array.from({ length: FIGHT_MAX_PLIES + 10 }, () => 'g1f3')],
      undone: 'yes',
    });

    
    expect(fight?.moves[0]).toBe('e2e4');
    expect(fight?.moves).toHaveLength(FIGHT_MAX_PLIES);
    expect(fight?.undone).toBe(false);
    expect(sanitizeFight({ bossId: 'gosha-gambit', side: 'w' })?.moves).toEqual([]);
  });

  it('пометка хода назад читается строго: только `true`', () => {
    
    expect(
      sanitizeFight({ bossId: 'gosha-gambit', side: 'w', moves: [], undone: true })?.undone,
    ).toBe(true);
    expect(sanitizeFight({ bossId: 'gosha-gambit', side: 'w', moves: [], undone: 1 })?.undone).toBe(
      false,
    );
  });
});

describe('Бой из хранилища: вне браузера', () => {
  it('хранилища нет — боя нет, и запись не падает', () => {
    
    expect(readStoredFight()).toBeNull();
    expect(() => writeStoredFight(null)).not.toThrow();
  });
});
