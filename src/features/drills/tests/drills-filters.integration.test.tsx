import { beforeEach, describe, expect, it } from 'vitest';
import { drillsApi, type DrillFilter } from '@/api/drills';
import { ApiError } from '@/lib/api';
import { parsePgn } from '@/lib/pgn';
import { setActiveMockUser } from '@/mocks/handlers/auth';
import { PERSONAS } from '@/test/personas';


const ALEKHINE = 'Алехин, Александр';
const CAPABLANCA = 'Капабланка, Хосе Рауль';
const KARPOV = 'Карпов, Анатолий';


async function pick(filter: DrillFilter) {
  const response = await drillsApi.next('INTUITION', 'single', filter);
  return response.items;
}

describe('Дриллы: условия пула из контракта', () => {
  beforeEach(() => {
    setActiveMockUser(PERSONAS.lite.userId);
  });

  it('семья дебюта собирает все свои варианты одним условием', async () => {
    
    const family = await pick({ family: 'Ruy Lopez' });

    
    expect(family.length).toBeGreaterThan(0);
    expect(family.every((item) => item.game?.opening?.startsWith('Ruy Lopez'))).toBe(true);

    
    await expect(drillsApi.next('INTUITION', 'single', { family: 'Réti Opening' })).rejects.toThrow(
      ApiError,
    );
  });

  it('вариант дебюта — точное имя из справочника', async () => {
    
    const exact = await pick({ opening: 'QGD: вариация с 4.Nf3' });

    
    expect(exact).toHaveLength(1);
    expect(exact[0]?.game?.black).toBe(KARPOV);

    
    await expect(drillsApi.next('INTUITION', 'single', { opening: 'QGD' })).rejects.toThrow(
      ApiError,
    );
  });

  it('итог партии — для стороны, за которую играет карточка', async () => {
    
    const wins = await pick({ color: 'w', result: 'WIN' });

    
    expect(wins.length).toBeGreaterThan(0);
    expect(wins.every((item) => item.game?.result === '1-0')).toBe(true);

    
    const losses = await pick({ color: 'b', result: 'LOSS' });
    expect(losses.every((item) => item.game?.result === '1-0')).toBe(true);

    
    const draws = await pick({ color: 'w', result: 'DRAW' });
    expect(draws.every((item) => item.game?.result === '1/2-1/2')).toBe(true);
  });

  it('позиция ищется среди всех ходов партии, а не только стартовой', async () => {
    
    const [card] = (await drillsApi.next('GUESS', 'single')).items;
    const parsed = parsePgn(card?.pgn ?? '');
    if (!parsed.ok) throw new Error('Демо-партия не разобралась');
    const later = parsed.value.nodes[2]?.after;
    if (!later) throw new Error('В партии меньше трёх ходов');

    
    const found = await drillsApi.next('GUESS', 'single', { fen: later });

    
    expect(found.items.map((item) => item.id)).toContain(card?.id);
  });

  it('битый итог и битая позиция — 400, а не пустой пул', async () => {
    
    await expect(
      drillsApi.next('INTUITION', 'single', { result: 'MAYBE' as never }),
    ).rejects.toThrow(ApiError);
    await expect(drillsApi.next('INTUITION', 'single', { fen: 'не позиция' })).rejects.toThrow(
      ApiError,
    );
  });

  it('условия складываются, а несовместимая пара даёт пустой пул', async () => {
    
    const found = await pick({ color: 'w', family: 'Ruy Lopez', player: CAPABLANCA });

    
    expect(found[0]?.game?.white).toBe(ALEKHINE);
    expect(found[0]?.game?.black).toBe(CAPABLANCA);

    
    
    await expect(
      drillsApi.next('INTUITION', 'single', { family: 'Ruy Lopez', player: 'Каспаров, Гарри' }),
    ).rejects.toThrow(ApiError);
  });
});
