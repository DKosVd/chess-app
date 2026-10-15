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

  it('название дебюта сужает пул подстрокой', async () => {
    
    const qgd = await pick({ opening: 'QGD' });

    
    expect(qgd).toHaveLength(1);
    expect(qgd[0]?.game?.opening).toContain('QGD');
    expect(qgd[0]?.game?.black).toBe(KARPOV);
  });

  it('соперник — сторона напротив выбранной', async () => {
    
    const againstKarpov = await pick({ color: 'w', opponent: KARPOV });

    
    expect(againstKarpov).toHaveLength(1);
    expect(againstKarpov[0]?.game?.black).toBe(KARPOV);

    
    const againstAlekhine = await pick({ color: 'b', opponent: ALEKHINE });

    
    expect(againstAlekhine[0]?.game?.white).toBe(ALEKHINE);

    
    await expect(
      drillsApi.next('INTUITION', 'single', { color: 'w', opponent: ALEKHINE }),
    ).rejects.toThrow(ApiError);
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
    
    const found = await pick({ color: 'w', opening: 'Ruy Lopez', opponent: CAPABLANCA });

    
    expect(found[0]?.game?.white).toBe(ALEKHINE);
    expect(found[0]?.game?.black).toBe(CAPABLANCA);

    
    
    await expect(
      drillsApi.next('INTUITION', 'single', { opening: 'Ruy Lopez', opponent: 'Каспаров, Гарри' }),
    ).rejects.toThrow(ApiError);
  });
});
