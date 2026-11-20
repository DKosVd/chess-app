import { describe, expect, it } from 'vitest';
import type { StudyTree } from '@/api/studies';
import { pgnPreview, studioTreeToSolution } from '@/features/studies/utils/studio-tree';

describe('Студии: дерево и предпросмотр PGN', () => {
  it('считает ходы и собирает дерево просмотра из PGN', () => {
    const preview = pgnPreview('1. e4 e5 2. Nf3 (2. Bc4 Nc6)');
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.moves).toBe(5);
    expect(preview.tree.rootChildren[0]?.san).toBe('e4');
  });

  it('различает пустой, битый и составной PGN', () => {
    expect(pgnPreview('')).toEqual({ ok: false, error: 'empty' });
    expect(pgnPreview('не pgn')).toEqual({ ok: false, error: 'invalid' });
    expect(pgnPreview('[Event "A"]\n\n1. e4 e5\n\n[Event "B"]\n\n1. d4 d5')).toEqual({
      ok: false,
      error: 'multiple',
    });
  });

  it('переносит комментарий и значок хода из дерева сервера', () => {
    const tree: StudyTree = {
      root: {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        children: [
          {
            san: 'e4',
            uci: 'e2e4',
            ply: 1,
            comment: 'забираем центр',
            glyphs: [1],
            children: [],
          },
        ],
      },
    };
    const solution = studioTreeToSolution(tree);
    expect(solution.rootChildren[0]).toMatchObject({
      san: 'e4',
      comment: 'забираем центр',
      glyph: '!',
    });
  });
});
