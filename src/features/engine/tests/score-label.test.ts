import { describe, expect, it } from 'vitest';
import { DEFAULT_POSITION } from 'chess.js';
import { STR } from '@/ui/strings';
import {
  describeScore,
  evalBarLabel,
  formatLineScore,
  sanLine,
} from '@/features/engine/utils/score-label';



const START = DEFAULT_POSITION;

describe('Движок: линия в SAN', () => {
  it('переигрывает UCI-линию в SAN', () => {
    expect(sanLine(START, ['e2e4', 'e7e5', 'g1f3'])).toBe('e4 e5 Nf3');
  });

  it('обрезает линию по лимиту ходов', () => {
    const long = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6'];
    expect(sanLine(START, long, 3)).toBe('e4 e5 Nf3');
    
    expect(sanLine(START, long).split(' ')).toHaveLength(5);
  });

  it('на нелегальном ходе останавливается, не выдумывая SAN', () => {
    expect(sanLine(START, ['e2e4', 'e7e7', 'g1f3'])).toBe('e4');
    expect(sanLine(START, [])).toBe('');
  });
});

describe('Движок: подпись оценки', () => {
  it('мат считается от стороны хода', () => {
    
    expect(describeScore({ kind: 'mate', value: 3 }, 'w')).toBe(
      `${STR.analysis.mateIn} 3 · ${STR.analysis.whiteAdvantage}`,
    );
    
    expect(describeScore({ kind: 'mate', value: 3 }, 'b')).toBe(
      `${STR.analysis.mateIn} 3 · ${STR.analysis.blackAdvantage}`,
    );
    
    expect(describeScore({ kind: 'mate', value: -2 }, 'b')).toBe(
      `${STR.analysis.mateIn} 2 · ${STR.analysis.whiteAdvantage}`,
    );
    expect(describeScore({ kind: 'mate', value: -2 }, 'w')).toBe(
      `${STR.analysis.mateIn} 2 · ${STR.analysis.blackAdvantage}`,
    );
  });

  it('равенство и перевес в пешках — с одной десятой', () => {
    expect(describeScore({ kind: 'cp', value: 0 }, 'w')).toBe(STR.analysis.equal);
    expect(describeScore({ kind: 'cp', value: 90 }, 'w')).toBe(
      `+0.9 · ${STR.analysis.whiteAdvantage}`,
    );
    
    expect(describeScore({ kind: 'cp', value: 120 }, 'b')).toBe(
      `−1.2 · ${STR.analysis.blackAdvantage}`,
    );
  });

  it('без оценки честно говорим, что её нет', () => {
    expect(evalBarLabel(null, 'w')).toBe(STR.analysisEngine.noScore);
    expect(evalBarLabel({ kind: 'cp', value: 0 }, 'w')).toBe(STR.analysis.equal);
  });
});

describe('Движок: оценка строки списка', () => {
  it('пешки — два знака, мат — как M', () => {
    expect(formatLineScore({ kind: 'cp', value: 85 }, 'w')).toBe('+0.85');
    expect(formatLineScore({ kind: 'cp', value: -120 }, 'w')).toBe('−1.20');
    expect(formatLineScore({ kind: 'cp', value: 0 }, 'w')).toBe('0.00');
    expect(formatLineScore({ kind: 'mate', value: 3 }, 'w')).toBe('+M3');
    expect(formatLineScore({ kind: 'mate', value: -2 }, 'b')).toBe('+M2');
    expect(formatLineScore(null, 'w')).toBe(STR.analysisEngine.noScoreShort);
  });

  it('знак приводится к белым: плюс движка у чёрных — минус для белых', () => {
    expect(formatLineScore({ kind: 'cp', value: 85 }, 'b')).toBe('−0.85');
    expect(formatLineScore({ kind: 'mate', value: 3 }, 'b')).toBe('−M3');
    
    expect(formatLineScore({ kind: 'mate', value: -2 }, 'w')).toBe('−M2');
  });
});
