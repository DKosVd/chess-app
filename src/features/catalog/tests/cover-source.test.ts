import { describe, expect, it } from 'vitest';
import type { MediaRef } from '@/api/media';
import { coverSourceOf } from '@/features/catalog/utils/cover-source';




function media(fields: Partial<MediaRef> = {}): MediaRef {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    kind: 'image',
    title: 'Обложка',
    url: 'https://cdn.example/cover.jpg',
    expiresAtEpochSeconds: 1_800_000_000,
    provider: 's3',
    ...fields,
  };
}

describe('Обложка: откуда брать адрес', () => {
  it('объект контракта важнее старой строки', () => {
    
    expect(coverSourceOf({ cover: media(), coverUrl: 'https://cdn.example/old.jpg' })).toEqual({
      kind: 'url',
      url: 'https://cdn.example/cover.jpg',
    });
  });

  it('у объекта адрес негоден — читаем старую строку', () => {
    
    expect(
      coverSourceOf({ cover: media({ url: null }), coverUrl: 'https://cdn.example/old.jpg' }),
    ).toEqual({ kind: 'url', url: 'https://cdn.example/old.jpg' });
    expect(coverSourceOf({ cover: media({ url: 'javascript:alert(1)' }) })).toBeNull();
  });

  it('путь метаданных превращается в запрос за адресом', () => {
    
    expect(
      coverSourceOf({ coverUrl: '/api/v1/media/22222222-2222-4222-8222-222222222222' }),
    ).toEqual({ kind: 'media', mediaId: '22222222-2222-4222-8222-222222222222' });
  });

  it('кривой идентификатор в пути метаданных — не обложка', () => {
    
    expect(coverSourceOf({ coverUrl: '/api/v1/media/' })).toBeNull();
    expect(coverSourceOf({ coverUrl: '/api/v1/media/../secret' })).toBeNull();
    expect(coverSourceOf({ coverUrl: '/api/v1/media/a b.jpg' })).toBeNull();
  });

  it('старая строка со ссылкой работает как ссылка', () => {
    
    expect(coverSourceOf({ coverUrl: 'https://cdn.example/cover.jpg' })).toEqual({
      kind: 'url',
      url: 'https://cdn.example/cover.jpg',
    });
    expect(coverSourceOf({ coverUrl: '/media/cover.jpg' })).toEqual({
      kind: 'url',
      url: '/media/cover.jpg',
    });
    
    expect(coverSourceOf({ coverUrl: '  https://cdn.example/cover.jpg  ' })).toEqual({
      kind: 'url',
      url: 'https://cdn.example/cover.jpg',
    });
  });

  it('нет обложки и мусор вместо неё — блока нет', () => {
    
    expect(coverSourceOf({})).toBeNull();
    expect(coverSourceOf({ cover: null, coverUrl: null })).toBeNull();
    expect(coverSourceOf({ coverUrl: '  ' })).toBeNull();
    expect(coverSourceOf({ coverUrl: '22222222-2222-4222-8222-222222222222' })).toBeNull();
    expect(coverSourceOf({ coverUrl: 'javascript:alert(1)' })).toBeNull();
  });
});
