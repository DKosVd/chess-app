import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import type { CourseVariation } from '@/api/catalog';
import type { SolutionNode } from '@/api/session';
import { courseLine, traineeSide, withStartTag } from '@/features/catalog/utils/course-line';
import { viewTreeFromPgn } from '@/features/board/utils/solution';
import { COURSE_PAGES } from './catalog';
import { IDEA_ARCHIVE } from './ideas';
import { MASTER_GAMES } from './master-games';




const courseLines = COURSE_PAGES.flatMap((course) =>
  course.chapters.flatMap((chapter) =>
    chapter.variations.map(
      (variation) => [`${course.id} / ${variation.title}`, variation, course.color] as const,
    ),
  ),
);


function treeFromSeed(source: { pgn: string; fen: string }) {
  return viewTreeFromPgn(withStartTag(source.pgn, source.fen));
}


const trees = [
  ...IDEA_ARCHIVE.map((idea) => [`идея ${idea.id}`, idea] as const),
  ...MASTER_GAMES.map((game) => [`партия ${game.id}`, game] as const),
];


function tryMove(chess: Chess, uci: string) {
  try {
    return chess.move(uci);
  } catch {
    return null;
  }
}


function lineProblems(variation: CourseVariation, courseColor: string): string[] {
  const line = courseLine(variation, courseColor);
  if (!line) return [`линия не собрана из pgn «${variation.pgn}»`];

  const problems: string[] = [];
  let chess: Chess;
  try {
    chess = new Chess(line.fen);
  } catch {
    return [`невалидный старт «${line.fen}»`];
  }

  for (const [index, ply] of line.plies.entries()) {
    const played = tryMove(chess, ply.uci);
    if (!played) {
      problems.push(`ход #${index + 1} ${ply.san} (${ply.uci}) неприменим после «${chess.fen()}»`);
      break;
    }
    if (played.san !== ply.san) {
      problems.push(`ход #${index + 1}: SAN «${played.san}» != заявленный «${ply.san}»`);
      break;
    }
  }

  return problems;
}


function keyColors(variation: CourseVariation, courseColor: string): string[] {
  const line = courseLine(variation, courseColor);
  if (!line) return [];
  let chess = new Chess(line.fen);
  const colors = new Set<string>();
  for (const ply of line.plies) {
    const played = tryMove(chess, ply.uci);
    if (!played) break;
    if (ply.key) colors.add(played.color);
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
  it.each(courseLines)(
    'линия %s: pgn разбирается, ходы применимы и совпадают с SAN',
    (_label, variation, color) => {
      
      expect(lineProblems(variation, color)).toEqual([]);
    },
  );

  it.each(courseLines)('линия %s: key-ходы одного цвета', (_label, variation, color) => {
    
    expect(keyColors(variation, color).length).toBeLessThanOrEqual(1);
  });

  it.each(courseLines)('линия %s: есть ходы и валидный старт', (_label, variation, color) => {
    
    const line = courseLine(variation, color);
    expect(line?.plies.length ?? 0).toBeGreaterThan(0);
    expect(() => new Chess(line?.fen ?? '')).not.toThrow();
  });

  it.each(courseLines)('линия %s: спрашиваем сторону курса', (_label, variation, color) => {
    
    const line = courseLine(variation, color);
    expect(line?.side).toBe(traineeSide(color, line?.fen ?? ''));
    expect(line?.plies.some((ply) => ply.key)).toBe(true);
  });
});

describe('Сид каталога: линии идей и мастер-партий', () => {
  it.each(trees)('%s: pgn разбирается и ходы применимы от своего FEN', (_label, source) => {
    
    const line = treeFromSeed(source);

    
    expect(line).not.toBeNull();
    expect(treeProblems(line?.fen ?? '', line?.tree.rootChildren ?? [])).toEqual([]);
  });

  it.each(trees)('%s: id узлов уникальны', (_label, source) => {
    
    const ids = treeIds(treeFromSeed(source)?.tree.rootChildren ?? []);

    
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(trees)('%s: ходы — не тактика', (_label, source) => {
    
    const children = treeFromSeed(source)?.tree.rootChildren ?? [];
    const decisionPoints = treeIds(children).length > 0 ? collectDecisionPoints(children) : [];

    
    expect(decisionPoints).toEqual([]);
  });

  it.each(trees)(
    '%s: в pgn есть боковой вариант — просмотрщику есть что показать',
    (_label, source) => {
      
      expect(source.pgn).toContain('(');
    },
  );
});


function collectDecisionPoints(children: readonly SolutionNode[]): string[] {
  return children.flatMap((node) => [
    ...(node.isDecisionPoint ? [node.id] : []),
    ...collectDecisionPoints(node.children ?? []),
  ]);
}


const autoMovesOf = (variation: CourseVariation, courseColor: string) =>
  (courseLine(variation, courseColor)?.plies ?? []).filter((ply) => !ply.key);

describe('Сид каталога: осмысленность наполнения', () => {
  it('у курсов есть опубликованные карточки и главы', () => {
    
    expect(COURSE_PAGES.length).toBeGreaterThan(0);
    expect(courseLines.length).toBeGreaterThan(0);
    expect(COURSE_PAGES.every((course) => course.chapters.length > 0)).toBe(true);
  });

  it('в курсах есть линии с чужими ходами: тренажёр показывает и их', () => {
    
    const withAuto = courseLines.filter(
      ([, variation, color]) => autoMovesOf(variation, color).length > 0,
    );

    
    expect(withAuto.length).toBeGreaterThan(0);
  });
});
