import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ANALYSIS_SETTINGS,
  sanitizeAnalysisSettings,
} from '@/features/analysis/utils/analysis-settings';



describe('Настройки анализа: фильтр хранилища', () => {
  it('без сохранённых настроек берём значения по умолчанию', () => {
    expect(sanitizeAnalysisSettings(undefined)).toEqual(DEFAULT_ANALYSIS_SETTINGS);
    expect(sanitizeAnalysisSettings(null)).toEqual(DEFAULT_ANALYSIS_SETTINGS);
  });

  it('значения из шкал проходят, чужие — откатываются к запасным', () => {
    
    const garbage = {
      enabled: 'yes',
      movetimeMs: 12_345,
      multiPv: 99,
      hashMb: -1,
      extra: 'чужое поле',
    };

    
    expect(sanitizeAnalysisSettings(garbage)).toEqual(DEFAULT_ANALYSIS_SETTINGS);
    expect(sanitizeAnalysisSettings({ ...garbage, enabled: true, multiPv: 5 })).toEqual({
      ...DEFAULT_ANALYSIS_SETTINGS,
      enabled: true,
      multiPv: 5,
    });
    expect(sanitizeAnalysisSettings('мусор')).toEqual(DEFAULT_ANALYSIS_SETTINGS);
  });

  it('потоки хранятся только как чип шкалы, иначе поля нет вовсе', () => {
    
    expect(sanitizeAnalysisSettings({ threads: 3 })).toEqual(DEFAULT_ANALYSIS_SETTINGS);
    expect(sanitizeAnalysisSettings({ threads: '4' })).toEqual(DEFAULT_ANALYSIS_SETTINGS);
    expect(sanitizeAnalysisSettings({ threads: 99 })).toEqual(DEFAULT_ANALYSIS_SETTINGS);

    
    
    expect(sanitizeAnalysisSettings({ hashMb: 32, threads: 4 })).toEqual({
      ...DEFAULT_ANALYSIS_SETTINGS,
      hashMb: 32,
      threads: 4,
    });
  });

  it('стрелки включены по умолчанию и выключаются только явным false', () => {
    
    const withoutArrows = sanitizeAnalysisSettings({ hashMb: 32 });

    
    expect(withoutArrows.showArrows).toBe(true);
    
    expect(sanitizeAnalysisSettings({ showArrows: false }).showArrows).toBe(false);
    expect(sanitizeAnalysisSettings({ showArrows: 'нет' }).showArrows).toBe(true);
  });
});
