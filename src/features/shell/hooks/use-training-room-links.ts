import { type Icon as PhosphorIcon } from '@phosphor-icons/react';
import { useMemo } from 'react';
import type { NavEntry } from '@/features/access/utils/access';
import { navItemsOf } from '@/features/access/utils/access';
import type { AppNavId } from '@/features/access/constants';




const TRAINING_ROOM_ID: AppNavId = 'training';


export interface TrainingRoomLink {
  id: AppNavId;
  href: string;
  label: string;
  icon: PhosphorIcon;
}


export function trainingRoomLinksOf(entries: readonly NavEntry[]): readonly TrainingRoomLink[] {
  const room = navItemsOf(entries).find((item) => item.id === TRAINING_ROOM_ID);
  return room?.children ?? [];
}


export function useTrainingRoomLinks(entries: readonly NavEntry[]): readonly TrainingRoomLink[] {
  return useMemo(() => trainingRoomLinksOf(entries), [entries]);
}
