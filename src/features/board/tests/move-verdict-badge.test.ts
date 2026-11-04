import { describe, expect, it } from 'vitest';
import { moveVerdictBadge } from '@/features/board/components/move-verdict-badge';
import { STR } from '@/ui/strings';


describe('Значок вердикта у фигуры', () => {
  it('верный ход — зелёный с подписью «верно»', () => {
    
    const badge = moveVerdictBadge('correct', 'e4');

    
    expect(badge.square).toBe('e4');
    expect(badge.className).toContain('bg-good');
    expect(badge.title).toBe(STR.board.moveCorrect);
    
    expect(badge.squareStyle?.backgroundColor).toBe('var(--board-verdict-good)');
  });

  it('ошибка — красная, нейтральный исход — янтарный', () => {
    
    expect(moveVerdictBadge('wrong', 'd5').className).toContain('bg-miss-solid');
    expect(moveVerdictBadge('wrong', 'd5').title).toBe(STR.board.moveWrong);
    expect(moveVerdictBadge('wrong', 'd5').squareStyle?.backgroundColor).toBe(
      'var(--board-verdict-miss)',
    );
    expect(moveVerdictBadge('neutral', 'f7').className).toContain('bg-caution');
    expect(moveVerdictBadge('neutral', 'f7').title).toBe(STR.board.moveNeutral);
    
    expect(moveVerdictBadge('neutral', 'f7').squareStyle).toBeUndefined();
  });
});
