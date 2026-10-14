import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SettingRow, SettingSection } from '@/features/board-prefs/components/setting-row';


describe('Ряд настроек', () => {
  it('раздел называет группу заголовком второго уровня', () => {
    
    render(
      <SettingSection title="Доска">
        <SettingRow icon={<svg data-testid="icon" />} title="Тени фигур" hint="Отделяют фигуры">
          <input type="checkbox" aria-label="Тени фигур" />
        </SettingRow>
      </SettingSection>,
    );

    
    expect(screen.getByRole('heading', { level: 2, name: 'Доска' })).toBeInTheDocument();
  });

  it('в ряду стоят знак, название, пояснение и управление', () => {
    
    render(
      <SettingRow icon={<svg data-testid="icon" />} title="Тени фигур" hint="Отделяют фигуры">
        <input type="checkbox" aria-label="Тени фигур" />
      </SettingRow>,
    );

    
    expect(screen.getByText('Тени фигур')).toBeInTheDocument();
    expect(screen.getByText('Отделяют фигуры')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Тени фигур' })).toBeInTheDocument();

    
    expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('маркер ряда отличает свою настройку от чужой', () => {
    
    render(
      <SettingRow icon={<svg />} title="Тема оформления" hint="На всех экранах" marker="app-theme">
        <input type="checkbox" aria-label="Тема оформления" />
      </SettingRow>,
    );

    
    const row = document.querySelector('[data-setting="app-theme"]');
    expect(row).not.toBeNull();
    expect(row).toHaveTextContent('Тема оформления');
  });

  it('вид ряда меняет место управления, но не содержимое', () => {
    
    const { rerender } = render(
      <SettingRow icon={<svg />} title="Вид списка" hint="Таблица или поток" layout="stacked">
        <button type="button">Таблица</button>
      </SettingRow>,
    );

    
    expect(screen.getByRole('button', { name: 'Таблица' })).toBeInTheDocument();

    
    rerender(
      <SettingRow icon={<svg />} title="Вид списка" hint="Таблица или поток">
        <button type="button">Таблица</button>
      </SettingRow>,
    );

    
    expect(screen.getByRole('button', { name: 'Таблица' })).toBeInTheDocument();
    expect(screen.getByText('Таблица или поток')).toBeInTheDocument();
  });
});
