import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { ENGINE_THREAD_OPTIONS } from '@/features/engine/constants';



export interface AnalysisSettings {
  
  enabled: boolean;
  
  movetimeMs: number;
  
  multiPv: number;
  
  hashMb: number;
  
  threads?: number;
  
  showArrows: boolean;
}


export const ANALYSIS_SETTINGS_KEY = 'ctp.analysisSettings.v1';


export const MOVETIME_OPTIONS_SECONDS = [1, 2, 5, 10, 30] as const;


export const MULTIPV_OPTIONS = [1, 2, 3, 4, 5] as const;


export const HASH_OPTIONS_MB = [16, 32, 64, 128] as const;

export const DEFAULT_ANALYSIS_SETTINGS: AnalysisSettings = {
  enabled: false,
  movetimeMs: 30_000,
  multiPv: 1,
  hashMb: 16,
  showArrows: true,
};


function pickOption<T extends number>(options: readonly T[], raw: unknown, fallback: T): T {
  return options.find((option) => option === raw) ?? fallback;
}


export function sanitizeAnalysisSettings(raw: unknown): AnalysisSettings {
  const value: Partial<Record<keyof AnalysisSettings, unknown>> =
    typeof raw === 'object' && raw !== null ? (raw as Partial<AnalysisSettings>) : {};
  const seconds =
    typeof value.movetimeMs === 'number'
      ? value.movetimeMs / 1000
      : DEFAULT_ANALYSIS_SETTINGS.movetimeMs / 1000;
  const threads = ENGINE_THREAD_OPTIONS.find((option) => option === value.threads);
  return {
    enabled: value.enabled === true,
    movetimeMs: pickOption(MOVETIME_OPTIONS_SECONDS, seconds, 30) * 1000,
    multiPv: pickOption(MULTIPV_OPTIONS, value.multiPv, DEFAULT_ANALYSIS_SETTINGS.multiPv),
    hashMb: pickOption(HASH_OPTIONS_MB, value.hashMb, DEFAULT_ANALYSIS_SETTINGS.hashMb),
    
    
    ...(threads === undefined ? {} : { threads }),
    
    
    showArrows: value.showArrows !== false,
  };
}

interface AnalysisSettingsState {
  settings: AnalysisSettings;
  patch: (patch: Partial<AnalysisSettings>) => void;
}

export const useAnalysisSettingsStore = create<AnalysisSettingsState>()(
  persist(
    devtools(
      (set) => ({
        settings: DEFAULT_ANALYSIS_SETTINGS,
        patch: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
      }),
      { name: 'analysis-settings', enabled: import.meta.env.DEV },
    ),
    {
      name: ANALYSIS_SETTINGS_KEY,
      merge: (persisted, current) => ({
        ...current,
        settings: sanitizeAnalysisSettings(
          (persisted as { settings?: unknown } | undefined)?.settings,
        ),
      }),
    },
  ),
);


export function useAnalysisSettings() {
  const settings = useAnalysisSettingsStore((state) => state.settings);
  const set = useAnalysisSettingsStore((state) => state.patch);

  return { settings, set };
}
