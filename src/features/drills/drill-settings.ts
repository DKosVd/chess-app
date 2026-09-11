import { useCallback } from 'react';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { DrillMode } from '@/api/drills';




export type DrillSettingId = 'stormReview';


export interface DrillSettingSpec {
  id: DrillSettingId;
  
  modes: DrillMode[];
  
  options: readonly string[];
  defaultValue: string;
}


export const DRILL_MODE_SETTINGS: DrillSettingSpec[] = [
  {
    id: 'stormReview',
    modes: ['storm'],
    options: ['beat', 'instant'],
    defaultValue: 'beat',
  },
];


export function settingsForMode(mode: DrillMode): DrillSettingSpec[] {
  return DRILL_MODE_SETTINGS.filter((spec) => spec.modes.includes(mode));
}


export function defaultSettingValue(id: DrillSettingId): string {
  return DRILL_MODE_SETTINGS.find((spec) => spec.id === id)?.defaultValue ?? '';
}

interface DrillSettingsState {
  values: Partial<Record<DrillSettingId, string>>;
  setValue: (id: DrillSettingId, value: string) => void;
  
  reset: () => void;
}

export const useDrillSettingsStore = create<DrillSettingsState>()(
  devtools(
    (set) => ({
      values: {},
      setValue: (id, value) => set((state) => ({ values: { ...state.values, [id]: value } })),
      reset: () => set({ values: {} }),
    }),
    { name: 'drill-settings', enabled: import.meta.env.DEV },
  ),
);


export function readDrillSetting(id: DrillSettingId): string {
  return useDrillSettingsStore.getState().values[id] ?? defaultSettingValue(id);
}


export function useDrillSetting(id: DrillSettingId): string {
  const value = useDrillSettingsStore((state) => state.values[id]);
  return value ?? defaultSettingValue(id);
}


export function useModeSettings(mode: DrillMode) {
  const values = useDrillSettingsStore((state) => state.values);
  const setValue = useDrillSettingsStore((state) => state.setValue);
  const specs = settingsForMode(mode);

  const set = useCallback((id: DrillSettingId, value: string) => setValue(id, value), [setValue]);

  return {
    specs,
    valueOf: useCallback((id: DrillSettingId) => values[id] ?? defaultSettingValue(id), [values]),
    set,
  };
}


export function resetDrillSettings(): void {
  useDrillSettingsStore.getState().reset();
}
