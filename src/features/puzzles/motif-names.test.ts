import { describe, expect, it } from 'vitest';
import { motifLabel, openingLabel } from './motif-names';


describe('Имена мотивов', () => {
  it('известный мотив переводится, частые приёмы на месте', () => {
    expect(motifLabel('fork')).toBe('Вилка');
    expect(motifLabel('pin')).toBe('Связка');
    expect(motifLabel('mateIn2')).toBe('Мат в 2');
    expect(motifLabel('backRankMate')).toBe('Мат по последней горизонтали');
  });

  it('незнакомый токен остаётся токеном, а не пустой строкой', () => {
    expect(motifLabel('someRareMotif')).toBe('someRareMotif');
  });

  it('дебют приводится к читаемому виду без выдумывания перевода', () => {
    expect(openingLabel('Sicilian_Defense')).toBe('Sicilian Defense');
    expect(openingLabel('Italian_Game')).toBe('Italian Game');
    expect(openingLabel('unknown')).toBe('unknown');
  });
});
