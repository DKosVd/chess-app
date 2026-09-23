import { cleanup, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BOSSES } from './boss-profile';
import { BossPortrait } from './boss-portrait';



describe('Портрет босса', () => {
  it('рисуется для каждого босса ростера', () => {
    
    for (const boss of BOSSES) {
      const { container, unmount } = render(<BossPortrait boss={boss} />);
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.dataset.portrait).toBe(boss.id);
      expect(svg?.dataset.piece).toBe(boss.look.piece);
      unmount();
    }
    cleanup();
  });

  it('декоративен: скрыт от скринридера и не дублирует имя босса', () => {
    
    const boss = BOSSES[0]!;

    
    const { container } = render(<BossPortrait boss={boss} />);

    
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.querySelector('title')).toBeNull();
  });

  it('закрытый босс приглушён, открытый — нет', () => {
    
    const boss = BOSSES[1]!;

    
    const open = render(<BossPortrait boss={boss} />);
    const locked = render(<BossPortrait boss={boss} muted />);

    
    expect(open.container.querySelector('svg')?.dataset.muted).toBe('false');
    expect(locked.container.querySelector('svg')?.dataset.muted).toBe('true');
  });
});
