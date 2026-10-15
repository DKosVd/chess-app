import { describe, expect, it } from 'vitest';
import type { Bot } from '@/api/bots';
import { MEGA_DEPTH, MEGA_THINK_SECONDS } from '@/features/playground/constants';
import {
  MEGA_MIN_ELO,
  bossOfBot,
  bossesOfBots,
  bossTiersOf,
  eloLabel,
  lookOf,
  nextBossIn,
} from '@/features/playground/utils/boss-profile';




function botOf(over: Partial<Bot> & { id: string; elo: number }): Bot {
  return {
    name: 'Бот',
    description: null,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'WHITE',
    ...over,
  };
}

describe('Сила бота: ступени по Elo', () => {
  it('низкие ступени — узлы и Skill Level: UCI_Elo их не изображает', () => {
    
    expect(bossOfBot(botOf({ id: 'a', elo: 400 })).limit).toEqual({ nodes: 50 });
    expect(bossOfBot(botOf({ id: 'b', elo: 700 })).options).toEqual({ 'Skill Level': 0 });
    expect(bossOfBot(botOf({ id: 'c', elo: 1000 }))).toMatchObject({
      limit: { nodes: 2000 },
      options: { 'Skill Level': 2 },
      threads: 1,
    });
  });

  it('средние ступени ограничивает сам движок: рейтинг берём из бота', () => {
    
    expect(bossOfBot(botOf({ id: 'd', elo: 1320 }))).toMatchObject({
      limit: { movetime: 300 },
      options: { UCI_LimitStrength: 'true', UCI_Elo: 1320 },
    });
    expect(bossOfBot(botOf({ id: 'e', elo: 2300 }))).toMatchObject({
      limit: { movetime: 1200 },
      options: { UCI_LimitStrength: 'true', UCI_Elo: 2300 },
      threads: 'max',
    });
  });

  it('выше верхней ступени силу никто не ограничивает', () => {
    
    const boss = bossOfBot(botOf({ id: 'f', elo: 5000 }));

    
    expect(boss.options).toBeUndefined();
    expect(boss.limit).toEqual({ depth: MEGA_DEPTH, movetime: MEGA_THINK_SECONDS * 1000 });
  });

  it('верхние ступени — глубина, без ограничения силы', () => {
    
    expect(bossOfBot(botOf({ id: 'g', elo: 2700 }))).toMatchObject({
      limit: { depth: 14 },
      options: undefined,
    });
    expect(bossOfBot(botOf({ id: 'h', elo: 3000 }))).toMatchObject({
      limit: { depth: MEGA_DEPTH, movetime: MEGA_THINK_SECONDS * 1000 },
      options: undefined,
      threads: 'max',
    });
  });

  it('ход назад отбирается у мега-ступени, а не у последнего в списке', () => {
    
    
    expect(bossOfBot(botOf({ id: 'i', elo: MEGA_MIN_ELO - 1 })).undoAllowed).toBe(true);
    expect(bossOfBot(botOf({ id: 'j', elo: MEGA_MIN_ELO })).undoAllowed).toBe(false);
  });

  it('данные сервера не переписываются клиентом', () => {
    
    const boss = bossOfBot(
      botOf({
        id: 'k',
        elo: 1600,
        name: 'Мистер Тактика',
        description: 'Любит ловушки в дебюте',
        side: 'BLACK',
        fen: '8/P6k/8/8/8/8/8/K7 w - - 0 1',
      }),
    );

    
    expect(boss).toMatchObject({
      name: 'Мистер Тактика',
      description: 'Любит ловушки в дебюте',
      side: 'BLACK',
      fen: '8/P6k/8/8/8/8/8/K7 w - - 0 1',
      
      order: 0,
    });
  });

  it('бот без описания — без реплики, а не с пустой строкой', () => {
    expect(bossOfBot(botOf({ id: 'l', elo: 900 })).description).toBeNull();
  });
});

describe('Лицо бота', () => {
  it('лицо зависит от идентификатора: у бота одна и та же физиономия', () => {
    
    expect(lookOf('b4000000-0000-4000-8000-000000000001')).toEqual(
      lookOf('b4000000-0000-4000-8000-000000000001'),
    );
    expect(lookOf('')).toBeDefined();
    expect(lookOf('b4000000-0000-4000-8000-000000000001').piece).toBeTruthy();
  });
});

describe('Лестница из ответа каталога', () => {
  it('сортируется по силе: порядок ответа сервера не важен', () => {
    
    const bots = [
      botOf({ id: 'slow', elo: 2300, name: 'Слабый' }),
      botOf({ id: 'first', elo: 400, name: 'Первый' }),
      botOf({ id: 'mid', elo: 1000, name: 'Средний' }),
    ];

    
    const bosses = bossesOfBots(bots);

    
    expect(bosses.map((boss) => boss.id)).toEqual(['first', 'mid', 'slow']);
    expect(bosses.map((boss) => boss.order)).toEqual([0, 1, 2]);
  });

  it('при равном рейтинге порядок держит имя: список не прыгает', () => {
    
    const bosses = bossesOfBots([
      botOf({ id: 'b', elo: 1000, name: 'Борис' }),
      botOf({ id: 'a', elo: 1000, name: 'Анна' }),
    ]);

    
    expect(bosses.map((boss) => boss.name)).toEqual(['Анна', 'Борис']);
  });

  it('пустой каталог — пустая лестница, а не падение', () => {
    
    expect(bossesOfBots([])).toEqual([]);
    expect(bossTiersOf([])).toEqual([]);
  });

  it('следующий босс — по лестнице, после сильнейшего его нет', () => {
    
    const bosses = bossesOfBots([botOf({ id: 'a', elo: 400 }), botOf({ id: 'b', elo: 900 })]);

    
    expect(nextBossIn(bosses, bosses[0])?.id).toBe('b');
    expect(nextBossIn(bosses, bosses[1])).toBeNull();
  });
});

describe('Полосы силы', () => {
  it('границы по честным числам: клуб с 1320, мастера с 1800, мега с 2500', () => {
    
    const bosses = bossesOfBots([
      botOf({ id: 'novice', elo: 1319, name: 'Первый' }),
      botOf({ id: 'club', elo: 1320, name: 'Второй' }),
      botOf({ id: 'master', elo: 1800, name: 'Третий' }),
      botOf({ id: 'mega', elo: 2500, name: 'Четвёртый' }),
    ]);

    
    const tiers = bossTiersOf(bosses);

    
    expect(tiers.map((tier) => tier.key)).toEqual(['novice', 'club', 'master', 'mega']);
    expect(tiers.map((tier) => tier.bosses.map((boss) => boss.id))).toEqual([
      ['novice'],
      ['club'],
      ['master'],
      ['mega'],
    ]);
  });

  it('полоса без боссов не появляется: заголовок над пустотой не нужен', () => {
    
    const tiers = bossTiersOf(
      bossesOfBots([botOf({ id: 'a', elo: 400 }), botOf({ id: 'b', elo: 3000 })]),
    );

    
    expect(tiers.map((tier) => tier.key)).toEqual(['novice', 'mega']);
  });
});

describe('Ярлык силы', () => {
  it('показывает примерное число из каталога, без выдуманных «плюсов»', () => {
    
    expect(eloLabel(bossOfBot(botOf({ id: 'a', elo: 400 })))).toContain('400');
    expect(eloLabel(bossOfBot(botOf({ id: 'b', elo: 3000 })))).toContain('3000');
  });
});
