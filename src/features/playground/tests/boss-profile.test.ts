import { describe, expect, it } from 'vitest';
import { MEGA_DEPTH, MEGA_ORDER, MEGA_THINK_SECONDS } from '@/features/playground/constants';
import {
  BOSSES,
  BOSS_COUNT,
  BOSS_TIERS,
  bossById,
  bossTiers,
  isMegaBoss,
  nextBoss,
} from '@/features/playground/utils/boss-profile';



describe('Ростер: целостность лестницы', () => {
  it('боссы пронумерованы подряд с нуля, идентификаторы уникальны', () => {
    
    const orders = BOSSES.map((boss) => boss.order);
    const ids = BOSSES.map((boss) => boss.id);

    
    expect(orders).toEqual(BOSSES.map((_, index) => index));
    expect(new Set(ids).size).toBe(BOSS_COUNT);
  });

  it('мега-босс последний, без права на ход назад, на глубине 22 и с потолком времени', () => {
    
    const mega = BOSSES[BOSSES.length - 1];

    
    expect(mega).toBeDefined();
    expect(isMegaBoss(mega!)).toBe(true);
    expect(mega!.order).toBe(MEGA_ORDER);
    expect(mega!.undoAllowed).toBe(false);
    expect(mega!.limit).toEqual({ depth: MEGA_DEPTH, movetime: MEGA_THINK_SECONDS * 1000 });
    
    expect(mega!.options).toBeUndefined();
  });

  it('мега-босс один: право на ход назад есть у всех остальных', () => {
    
    const withoutUndo = BOSSES.filter((boss) => !boss.undoAllowed);

    
    expect(withoutUndo).toHaveLength(1);
  });

  it('сила растёт по лестнице: ярлык Elo не убывает', () => {
    
    const elos = BOSSES.map((boss) => boss.elo);

    
    expect(elos).toEqual([...elos].sort((a, b) => a - b));
    expect(new Set(elos).size).toBe(BOSS_COUNT);
  });
});

describe('Ростер: полосы силы', () => {
  it('делят ростер без пропусков и дублей, порядок сохранён', () => {
    
    const ids = bossTiers().flatMap((tier) => tier.bosses.map((boss) => boss.id));

    
    expect(ids).toEqual(BOSSES.map((boss) => boss.id));
    expect(new Set(ids).size).toBe(BOSS_COUNT);
  });

  it('полосы идут от новичков к мега-боссу, и в каждой есть босс', () => {
    
    const tiers = bossTiers();

    
    expect(tiers.map((tier) => tier.key)).toEqual(['novice', 'club', 'master', 'mega']);
    expect(tiers.map((tier) => tier.bosses.length)).toEqual(
      BOSS_TIERS.map((tier) => tier.ids.length),
    );
    for (const tier of tiers) expect(tier.bosses.length).toBeGreaterThan(0);
  });

  it('мега-босс стоит в последней полосе один: это испытание, а не ряд', () => {
    
    const megaTier = bossTiers().at(-1);

    
    expect(megaTier?.bosses.map((boss) => boss.id)).toEqual(['cyclop-22']);
  });
});

describe('Ростер: рычаги силы', () => {
  it('слабые ступени (ниже пола UCI_Elo) ограничены бюджетом поиска, а не рейтингом', () => {
    
    const weak = BOSSES.filter((boss) => boss.elo < 1320);

    
    expect(weak.map((boss) => boss.elo)).toEqual([400, 700, 1000]);
    for (const boss of weak) {
      expect(boss.options?.['UCI_Elo']).toBeUndefined();
      expect(boss.options?.['Skill Level']).toBeTypeOf('number');
      expect(boss.limit).toHaveProperty('nodes');
    }
  });

  it('средние ступени изображают рейтинг самим движком: UCI_LimitStrength + UCI_Elo', () => {
    
    const byElo = BOSSES.filter((boss) => boss.elo >= 1320 && boss.elo < 2700);

    
    expect(byElo.map((boss) => boss.elo)).toEqual([1320, 1600, 1900, 2300]);
    for (const boss of byElo) {
      expect(boss.options?.['UCI_LimitStrength']).toBe('true');
      expect(boss.options?.['UCI_Elo']).toBe(boss.elo);
      
      expect(boss.elo).toBeLessThanOrEqual(3190);
      expect(boss.limit).toHaveProperty('movetime');
    }
  });

  it('верхняя ступень и мега-босс силу не ограничивают вовсе', () => {
    
    const unlimited = BOSSES.filter((boss) => boss.elo >= 2700);

    
    expect(unlimited.map((boss) => boss.id)).toEqual(['endgame-edik', 'cyclop-22']);
    for (const boss of unlimited) {
      expect(boss.options).toBeUndefined();
      expect(boss.limit).toHaveProperty('depth');
    }
  });

  it('мега-босс и верхние ступени получают потоки по железу', () => {
    
    const maxThreads = BOSSES.filter((boss) => boss.threads === 'max');

    
    expect(maxThreads.map((boss) => boss.elo)).toEqual([2300, 2700, 3000]);
    expect(BOSSES.filter((boss) => boss.threads === 1).length).toBeGreaterThan(0);
  });
});

describe('Ростер: поиск по идентификатору', () => {
  it('известный слаг находит босса, неизвестный — ничего', () => {
    
    expect(bossById('gosha-gambit')?.elo).toBe(400);
    expect(bossById('cyclop-22')?.id).toBe('cyclop-22');
    expect(bossById('nope')).toBeNull();
    expect(bossById('')).toBeNull();
  });

  it('следующий босс — по порядку, у последнего его нет', () => {
    
    expect(nextBoss(BOSSES[0]!)?.order).toBe(1);
    expect(nextBoss(BOSSES[BOSS_COUNT - 1]!)).toBeNull();
  });
});
