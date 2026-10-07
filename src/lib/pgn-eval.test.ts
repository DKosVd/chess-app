import { describe, expect, it } from 'vitest';
import { MATE_SCORE_CP } from './format-eval';
import { evaluationToNag, nagToEvaluation, parsePgnEval, type PgnEvaluation } from './pgn-eval';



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

describe('Оценка позиции: `[%eval …]` → сантипешки', () => {
  it('число пешек читается в сантипешки, знак остаётся в пользу белых', () => {
    
    expect(parsePgnEval('0.24')).toBe(24);
    expect(parsePgnEval('-1.2')).toBe(-120);
    expect(parsePgnEval('+0.5')).toBe(50);
    expect(parsePgnEval(' 0 ')).toBe(0);
  });

  it('мат читается крайним значением: `#3` — за белых, `#-3` — за чёрных', () => {
    
    expect(parsePgnEval('#3')).toBe(MATE_SCORE_CP);
    expect(parsePgnEval('#-3')).toBe(-MATE_SCORE_CP);
    expect(parsePgnEval('M5')).toBe(MATE_SCORE_CP);
    expect(parsePgnEval('-M2')).toBe(-MATE_SCORE_CP);
  });

  it('пустое и нечитаемое значение оценкой не становится', () => {
    
    expect(parsePgnEval('')).toBeUndefined();
    expect(parsePgnEval('   ')).toBeUndefined();
    expect(parsePgnEval('мат')).toBeUndefined();
  });

  it('нулевой мат — не оценка: `#0` и `0` значат разное', () => {
    
    expect(parsePgnEval('#0')).toBeUndefined();
  });
});
