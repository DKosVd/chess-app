import { cleanup, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Bot } from '@/api/bots';
import { bossOfBot } from '@/features/playground/utils/boss-profile';
import { BossPortrait } from '@/features/playground/components/boss-portrait';




function botOf(index: number): Bot {
  return {
    id: `b4000000-0000-4000-8000-00000000000${index}`,
    name: `Бот ${index}`,
    description: null,
    elo: 400 + index * 100,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    side: 'WHITE',
  };
}

describe('Портрет бота', () => {
  it('рисуется для каждого лица из набора', () => {
    
    for (let index = 0; index < 12; index += 1) {
      const boss = bossOfBot(botOf(index));
      const { container, unmount } = render(<BossPortrait boss={boss} />);
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.dataset.portrait).toBe(boss.id);
      expect(svg?.dataset.piece).toBe(boss.look.piece);
      unmount();
    }
    cleanup();
  });

  it('декоративен: скрыт от скринридера и не дублирует имя бота', () => {
    
    const boss = bossOfBot(botOf(0));

    
    const { container } = render(<BossPortrait boss={boss} />);

    
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.querySelector('title')).toBeNull();
  });
});
