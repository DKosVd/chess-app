import { beforeEach, describe, expect, it } from 'vitest';
import { botsApi } from '@/api/bots';
import { setActiveMockUser } from '@/mocks/handlers/auth';
import { DEMO_BOTS } from '@/mocks/state/bots';
import { PERSONAS } from '@/test/personas';
import { ApiError } from '@/lib/api';


describe('Боты: контракт каталога', () => {
  beforeEach(() => {
    setActiveMockUser(PERSONAS.lite.userId);
  });

  it('список приходит с обязательными полями', async () => {
    
    const bots = await botsApi.list();

    
    expect(bots.length).toBe(DEMO_BOTS.length);
    for (const bot of bots) {
      expect(bot.id).toBeTruthy();
      expect(bot.name).toBeTruthy();
      expect(bot.elo).toBeGreaterThan(0);
      expect(bot.fen).toContain(' ');
      expect(['WHITE', 'BLACK', 'ANY']).toContain(bot.side);
    }
  });

  it('бот по идентификатору приходит тем же, что и в списке', async () => {
    
    const [first] = DEMO_BOTS;

    
    const bot = await botsApi.get(first.id);

    
    expect(bot).toEqual(first);
  });

  it('незнакомый идентификатор — 404, а не первый бот', async () => {
    
    await expect(botsApi.get('b4000000-0000-4000-8000-00000000ffff')).rejects.toThrow(ApiError);
  });
});
