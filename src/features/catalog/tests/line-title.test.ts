import { describe, expect, it } from 'vitest';
import { splitLineTitle } from '@/features/catalog/utils/line-title';



describe('Линия курса: название и подпись из одного поля', () => {
  it('делит поле по черте: слева — имя линии, справа — подпись', () => {
    
    const line = splitLineTitle('Вилка на короля и ферзя | 1. Nd6+ Nxe5');

    
    expect(line).toEqual({ title: 'Вилка на короля и ферзя', subtitle: '1. Nd6+ Nxe5' });
  });

  it('обрезает пробелы вокруг разделителя: они оформление, а не текст', () => {
    expect(splitLineTitle('  Связка  |  1. Bg5 Nf6  ')).toEqual({
      title: 'Связка',
      subtitle: '1. Bg5 Nf6',
    });
  });

  it('без черты подписи нет — её берёт вызывающий', () => {
    expect(splitLineTitle('Центральный размен')).toEqual({
      title: 'Центральный размен',
      subtitle: null,
    });
  });

  it('делит по первой черте: черты в самой подписи остаются её частью', () => {
    expect(splitLineTitle('Размен | 1. dxe5 | конь отыгрывает')).toEqual({
      title: 'Размен',
      subtitle: '1. dxe5 | конь отыгрывает',
    });
  });

  it('пустую подпись подписью не считает', () => {
    expect(splitLineTitle('Только название |')).toEqual({
      title: 'Только название',
      subtitle: null,
    });
  });

  it('пустое имя берёт подписью: строка не остаётся без заголовка', () => {
    expect(splitLineTitle('| 1. e4 e5')).toEqual({ title: '1. e4 e5', subtitle: null });
  });
});
