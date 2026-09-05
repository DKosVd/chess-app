import { useState } from 'react';
import type { TrainingCategory } from '@/api/session';
import { DEFAULT_SESSION_VOLUME } from '@/features/session/constants';


export function usePickPanel() {
  const [category, setCategory] = useState<TrainingCategory | null>(null);
  const [volume, setVolume] = useState(DEFAULT_SESSION_VOLUME);

  const pickCategory = (next: TrainingCategory) => setCategory(next);
  const pickVolume = (next: number) => setVolume(next);

  return { category, volume, pickCategory, pickVolume };
}
