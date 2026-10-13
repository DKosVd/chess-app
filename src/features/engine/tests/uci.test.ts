import { describe, expect, it } from 'vitest';
import {
  UCI_DEPTH_TIMEOUT_MS,
  UCI_LIMIT_GRACE_MS,
  UCI_MAX_DEPTH,
  UCI_MAX_MULTIPV,
  UCI_MAX_NODES,
  UCI_MIN_MOVETIME_MS,
  UCI_MIN_NODES,
  applyUciInfo,
  clampLimit,
  clampMultiPv,
  createUciLines,
  goCommand,
  limitKey,
  parseInfoLine,
  positionCommand,
  safetyTimeoutMs,
  setOptionCommand,
  uciLinesToEval,
} from '@/features/engine/utils/uci';



describe('UCI: разбор строк движка', () => {
  it.each([
    ['info string NNUE evaluation using nn-5af11540bbfe.nnue'],
    ['info currmove e2e4 currmovenumber 1'],
  ])('служебная строка без глубины отброшена: %s', (line) => {
    
    expect(parseInfoLine(line)).toBeNull();
  });

  it('обычная строка: глубина, оценка и линия', () => {
    
    const info = parseInfoLine(
      'info depth 12 seldepth 18 score cp 31 nodes 1234 nps 50000 pv e2e4 e7e5 g1f3',
    );

    
    expect(info?.depth).toBe(12);
    expect(info?.multipv).toBe(1);
    expect(info?.score).toEqual({ kind: 'cp', value: 31 });
    expect(info?.pv.join(' ')).toBe('e2e4 e7e5 g1f3');
  });

  it('строка без оценки и линии полезна только глубиной', () => {
    
    const info = parseInfoLine('info depth 10 nodes 42');

    
    expect(info).toEqual({ depth: 10, multipv: 1, score: null, pv: [] });
  });
});

describe('UCI: результат без линий', () => {
  it('пустой сбор — это отсутствие оценки, а не падение', () => {
    
    const evaluation = uciLinesToEval(createUciLines(), true);

    
    expect(evaluation).toMatchObject({ score: null, pv: [], lines: [], complete: true });
  });
});

describe('UCI: MultiPV', () => {
  it('собирает линии по номерам, по каждому номеру побеждает глубокая', () => {
    
    const collected = createUciLines();
    for (const line of [
      'info depth 12 seldepth 20 multipv 1 score cp 31 nodes 1000 pv e2e4 e7e5',
      'info depth 12 seldepth 20 multipv 2 score cp -12 nodes 900 pv d2d4 d7d5',
      'info depth 12 seldepth 20 multipv 3 score mate 3 nodes 800 pv g1f3 g8f6',
      'info depth 13 seldepth 22 multipv 1 score cp 40 nodes 2000 pv e2e4 e7e5 g1f3',
      'info depth 11 seldepth 18 multipv 1 score cp 5 nodes 500 pv a2a3',
    ]) {
      const info = parseInfoLine(line);
      if (info) applyUciInfo(collected, info);
    }

    
    const evaluation = uciLinesToEval(collected, true);

    
    expect(evaluation.depth).toBe(13);
    expect(evaluation.lines.map((line) => line.multipv)).toEqual([1, 2, 3]);
    expect(evaluation.pv.join(' ')).toBe('e2e4 e7e5 g1f3');
    expect(evaluation.score).toEqual({ kind: 'cp', value: 40 });
    expect(evaluation.lines[2]?.score).toEqual({ kind: 'mate', value: 3 });
    expect(evaluation.complete).toBe(true);
  });
});

describe('UCI: команды движку', () => {
  it('MultiPV уходит в setoption', () => {
    
    expect(setOptionCommand('MultiPV', 3)).toBe('setoption name MultiPV value 3');
    expect(setOptionCommand('Skill Level', 20)).toBe('setoption name Skill Level value 20');
  });

  it('лимит поиска — время или глубина', () => {
    
    expect(goCommand({ depth: 18 })).toBe('go depth 18');
    expect(goCommand({ movetime: 30000 })).toBe('go movetime 30000');
  });

  it('бюджет узлов и связка лимитов уходят в `go` одной командой', () => {
    
    expect(goCommand({ nodes: 300 })).toBe('go nodes 300');
    expect(goCommand({ depth: 22, movetime: 15000 })).toBe('go depth 22 movetime 15000');
  });

  it.each([
    ['Hash', '16\nquit', 'setoption name Hash value 16 quit'],
    ['MultiPV\nquit', 3, 'setoption name MultiPV quit value 3'],
  ])('перевод строки в значении не добавляет вторую команду: %s', (name, value, expected) => {
    
    const command = setOptionCommand(name, value);

    
    expect(command).toBe(expected);
    expect(command).not.toContain('\n');
  });

  it('перевод строки в FEN не добавляет вторую команду', () => {
    
    const command = positionCommand(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1\nquit',
    );

    
    expect(command).toBe(
      'position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 quit',
    );
  });
});

describe('UCI: границы лимитов', () => {
  it('глубина ограничена снизу единицей и потолком', () => {
    
    expect(clampLimit({ depth: 99 })).toEqual({ depth: UCI_MAX_DEPTH });
    expect(clampLimit({ depth: 0 })).toEqual({ depth: 1 });
  });

  it('время поиска не ниже минимума', () => {
    
    expect(clampLimit({ movetime: 0 })).toEqual({ movetime: UCI_MIN_MOVETIME_MS });
  });

  it('бюджет узлов ограничен снизу единицей и потолком', () => {
    
    expect(clampLimit({ nodes: 0 })).toEqual({ nodes: UCI_MIN_NODES });
    expect(clampLimit({ nodes: 99_000_000 })).toEqual({ nodes: UCI_MAX_NODES });
  });

  it('связка «глубина + время» обрезается по обеим границам сразу', () => {
    
    expect(clampLimit({ depth: 99, movetime: 0 })).toEqual({
      depth: UCI_MAX_DEPTH,
      movetime: UCI_MIN_MOVETIME_MS,
    });
  });

  it('MultiPV — от 1 до потолка', () => {
    
    expect(clampMultiPv(9)).toBe(UCI_MAX_MULTIPV);
    expect(clampMultiPv(0)).toBe(1);
  });

  it('страховка: время поиска плюс запас, счёт (глубина, узлы) — общий таймаут', () => {
    
    expect(safetyTimeoutMs({ movetime: 30000 })).toBe(30000 + UCI_LIMIT_GRACE_MS);
    expect(safetyTimeoutMs({ depth: 18 })).toBe(UCI_DEPTH_TIMEOUT_MS);
    expect(safetyTimeoutMs({ nodes: 300 })).toBe(UCI_DEPTH_TIMEOUT_MS);
    
    expect(safetyTimeoutMs({ depth: 22, movetime: 15000 })).toBe(15000 + UCI_LIMIT_GRACE_MS);
  });

  it('терпение вызывающего важнее общей страховки', () => {
    
    
    expect(safetyTimeoutMs({ depth: 20 }, 120_000)).toBe(120_000);
    expect(safetyTimeoutMs({ movetime: 5000 }, 120_000)).toBe(120_000);
    
    expect(safetyTimeoutMs({ depth: 12 }, 0)).toBe(UCI_MIN_MOVETIME_MS);
  });

  it('ключ лимита различает вид ограничения и не зависит от порядка частей', () => {
    
    expect(limitKey({ depth: 16 })).toBe('d16');
    expect(limitKey({ movetime: 16 })).not.toBe(limitKey({ depth: 16 }));
    expect(limitKey({ nodes: 16 })).not.toBe(limitKey({ depth: 16 }));
    expect(limitKey({ depth: 22, movetime: 15000 })).toBe(
      limitKey({ movetime: 15000, depth: 22 } as const),
    );
    expect(limitKey({ depth: 22, movetime: 15000 })).not.toBe(limitKey({ depth: 22 }));
  });
});
