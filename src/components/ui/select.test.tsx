import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './select';


const OPTIONS = [
  { value: '', label: 'Все виды' },
  { value: 'game', label: 'Партии' },
  { value: 'puzzle', label: 'Задачи' },
];

describe('Выпадающий выбор', () => {
  it('подпись связана с полем, значение читается словами', () => {
    
    render(<Select label="Вид записи" value="puzzle" onValueChange={vi.fn()} options={OPTIONS} />);

    
    const field = screen.getByLabelText('Вид записи');
    expect(field).toBeInstanceOf(HTMLSelectElement);
    expect(field).toHaveValue('puzzle');
    expect(screen.getByRole('option', { name: 'Задачи' })).toBeInTheDocument();
  });

  it('смена положения отдаёт наверх одно значение, «любое» отдаётся пустой строкой', async () => {
    
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select label="Вид записи" value="puzzle" onValueChange={onValueChange} options={OPTIONS} />,
    );

    
    await user.selectOptions(screen.getByLabelText('Вид записи'), '');

    
    expect(onValueChange).toHaveBeenCalledWith('');
  });

  it('недоступное поле гасится и не принимает ввод', async () => {
    
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select
        label="Вид записи"
        value="game"
        disabled
        onValueChange={onValueChange}
        options={OPTIONS}
      />,
    );

    
    await user.selectOptions(screen.getByLabelText('Вид записи'), 'puzzle');

    
    expect(screen.getByLabelText('Вид записи')).toBeDisabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
