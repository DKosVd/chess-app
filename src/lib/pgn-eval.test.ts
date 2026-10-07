import { describe, expect, it } from 'vitest';
import { evaluationToNag, nagToEvaluation, type PgnEvaluation } from './pgn-eval';



describe('Оценка позиции: NAG → знак', () => {
  it('стандартные оценки преимущества читаются знаками', () => {
    
    expect(nagToEvaluation(10)).toBe('=');
    expect(nagToEvaluation(13)).toBe('∞');
    expect(nagToEvaluation(14)).toBe('⩲');
    expect(nagToEvaluation(15)).toBe('⩱');
    expect(nagToEvaluation(16)).toBe('±');
    expect(nagToEvaluation(17)).toBe('∓');
    expect(nagToEvaluation(18)).toBe('+−');
    expect(nagToEvaluation(19)).toBe('−+');
  });

  it('не оценка — нет знака: значок качества и характер позиции', () => {
    
    expect(nagToEvaluation(6)).toBeUndefined();
    expect(nagToEvaluation(11)).toBeUndefined();
    expect(nagToEvaluation(12)).toBeUndefined();
    expect(nagToEvaluation(0)).toBeUndefined();
    expect(nagToEvaluation(140)).toBeUndefined();
  });
});

describe('Оценка позиции: знак → NAG', () => {
  it('печать возвращает тот же номер: круг «разбор → экспорт» не сдвигается', () => {
    
    const signs: PgnEvaluation[] = ['=', '∞', '⩲', '⩱', '±', '∓', '+−', '−+'];

    
    for (const sign of signs) {
      const nag = evaluationToNag(sign);
      expect(nagToEvaluation(nag)).toBe(sign);
    }
    
    expect(evaluationToNag('⩱')).toBe(15);
    expect(evaluationToNag('−+')).toBe(19);
  });
});
