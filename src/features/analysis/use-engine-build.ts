import { useSyncExternalStore } from 'react';
import { engineBuildSnapshot, subscribeEngineBuild } from '@/features/engine/utils/engine-client';
import { engineBuildOf } from '@/features/engine/utils/engine-build';
import type { EngineBuild } from '@/features/engine/constants';


export function useEngineBuild(): EngineBuild {
  return engineBuildOf(useSyncExternalStore(subscribeEngineBuild, engineBuildSnapshot));
}
