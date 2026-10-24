import { describe, expect, it } from 'vitest';
import {
  historyDateLabel,
  historyMovesLabel,
  historyRowLabel,
} from '@/features/game-review/utils/history-row';
import { STR } from '@/ui/strings';



describe('Подпись строки истории', () => {
  it('согласует число полуходов с существительным', () => {
    expect(historyMovesLabel(1)).toBe('1 полуход');
    expect(historyMovesLabel(42)).toBe('42 полухода');
    expect(historyMovesLabel(5)).toBe('5 полуходов');
    expect(historyMovesLabel(0)).toBe('0 полуходов');
  });

  it('показывает местную дату и время разбора', () => {
    
    const moment = new Date(2026, 9, 24, 18, 5);

    
    const label = historyDateLabel(moment.toISOString());

    
    expect(label).toBe(`24 ${STR.date.months[9]}, 18:05`);
  });

  it('нераспознанную дату не превращает в «NaN undefined»', () => {
    expect(historyDateLabel('не дата')).toBe('не дата');
  });

  it('собирает строку из даты и счёта', () => {
    const moment = new Date(2026, 9, 24, 9, 0);
    expect(historyRowLabel(moment.toISOString(), 42)).toBe(
      `24 ${STR.date.months[9]}, 09:00 · 42 полухода`,
    );
  });
});
