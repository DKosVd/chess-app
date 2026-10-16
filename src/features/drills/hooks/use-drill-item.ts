import { useQuery } from '@tanstack/react-query';
import { drillItemQueryOptions } from '@/features/drills/api/queries';


export function useDrillItem(drillItemId: string | undefined) {
  return useQuery({
    ...drillItemQueryOptions(drillItemId ?? ''),
    
    
    enabled: Boolean(drillItemId),
  });
}
