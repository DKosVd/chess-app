import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import type { CourseMove, CourseVariation } from '@/api/catalog';
import type { SolutionNode } from '@/api/session';
import { COURSE_PAGES } from './catalog';
import { IDEA_ARCHIVE } from './ideas';
import { MASTER_GAMES } from './master-games';




const courseLines = COURSE_PAGES.flatMap((course) =>
  course.chapters.flatMap((chapter) =>
    chapter.variations.map(
      (variation) => [`${course.id} / ${variation.title}`, variation] as const,
    ),
  ),
);


const trees = [
  ...IDEA_ARCHIVE.map((idea) => [`идея ${idea.id}`, idea.fen, idea.solution.rootChildren] as const),
  ...MASTER_GAMES.map(
    (game) => [`партия ${game.id}`, game.fen, game.solution.rootChildren] as const,
  ),
];


function tryMove(chess: Chess, uci: string) {
  try {
    return chess.move(uci);
  } catch {
    return null;
  }
}


function lineProblems(variation: CourseVariation): string[] {
  const problems: string[] = [];
  let chess: Chess;
  try {
    chess = new Chess(variation.fen);
  } catch {
    return [`невалидный FEN «${variation.fen}»`];
  }

  for (const [index, move] of variation.moves.entries()) {
    const played = tryMove(chess, move.uci);
    if (!played) {
      problems.push(
        `ход #${index + 1} ${move.san} (${move.uci}) неприменим после «${chess.fen()}»`,
      );
      break;
    }
    if (played.san !== move.san) {
      problems.push(`ход #${index + 1}: SAN «${played.san}» != заявленный «${move.san}»`);
      break;
    }
  }

  return problems;
}


function keyColors(variation: CourseVariation): string[] {
  const chess = new Chess(variation.fen);
  const colors = new Set<string>();
  for (const move of variation.moves) {
    const played = tryMove(chess, move.uci);
    if (!played) break;
    if (move.key) colors.add(played.color);
  }
  return [...colors];
}


function treeProblems(fen: string, children: readonly SolutionNode[]): string[] {
  const problems: string[] = [];
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return [`невалидный FEN «${fen}»`];
  }

  const walk = (nodes: readonly SolutionNode[]): void => {
    for (const node of nodes) {
      const played = tryMove(chess, node.uciMove);
      if (!played) {
        problems.push(`ход ${node.san} (${node.uciMove}) неприменим после «${chess.fen()}»`);
        continue;
      }
      if (node.san && played.san !== node.san) {
        problems.push(`SAN «${played.san}» != «${node.san}» (${node.uciMove})`);
      }
      walk(node.children ?? []);
      chess.undo();
    }
  };

  walk(children);
  return problems;
}


function treeIds(children: readonly SolutionNode[]): string[] {
  return children.flatMap((node) => [node.id, ...treeIds(node.children ?? [])]);
}

describe('Сид каталога: линии курсов', () => {
  it.each(courseLines)('линия %s: ходы применимы и совпадают с SAN', (_label, variation) => {
    
    expect(lineProblems(variation)).toEqual([]);
  });

  it.each(courseLines)('линия %s: key-ходы одного цвета', (_label, variation) => {
    
    expect(keyColors(variation).length).toBeLessThanOrEqual(1);
  });

  it.each(courseLines)('линия %s: есть ходы и валидный старт', (_label, variation) => {
    
    expect(variation.moves.length).toBeGreaterThan(0);
    expect(() => new Chess(variation.fen)).not.toThrow();
  });

  it('у каждой вариации хотя бы один ход спрашивается у игрока', () => {
    
    const withoutKey = courseLines
      .map(([, variation]) => variation)
      .filter((variation) => !variation.moves.some((move) => move.key))
      .map((variation) => variation.title);

    
    expect(withoutKey).toEqual([]);
  });
});

describe('Сид каталога: деревья идей и мастер-партий', () => {
  it.each(trees)('%s: дерево применимо от своего FEN', (_label, fen, children) => {
    
    expect(treeProblems(fen, children)).toEqual([]);
  });

  it.each(trees)('%s: id узлов уникальны', (_label, _fen, children) => {
    
    const ids = treeIds(children);

    
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(trees)('%s: ходы деревьев — не тактика', (_label, _fen, children) => {
    
    const decisionPoints = treeIds(children).length > 0 ? collectDecisionPoints(children) : [];

    
    expect(decisionPoints).toEqual([]);
  });
});


function collectDecisionPoints(children: readonly SolutionNode[]): string[] {
  return children.flatMap((node) => [
    ...(node.isDecisionPoint ? [node.id] : []),
    ...collectDecisionPoints(node.children ?? []),
  ]);
}


const autoMovesOf = (variation: CourseVariation): CourseMove[] =>
  variation.moves.filter((move) => !move.key);

describe('Сид каталога: осмысленность наполнения', () => {
  it('у курсов есть опубликованные карточки и главы', () => {
    
    expect(COURSE_PAGES.length).toBeGreaterThan(0);
    expect(courseLines.length).toBeGreaterThan(0);
    expect(COURSE_PAGES.every((course) => course.chapters.length > 0)).toBe(true);
  });

  it('в курсах есть линии с чужими ходами: тренажёр показывает и их', () => {
    
    const withAuto = courseLines
      .map(([, variation]) => variation)
      .filter((variation) => autoMovesOf(variation).length > 0);

    
    expect(withAuto.length).toBeGreaterThan(0);
  });
});
