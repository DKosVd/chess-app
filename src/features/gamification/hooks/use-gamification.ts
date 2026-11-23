import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gamificationApi } from '@/api/gamification';
import type { GamificationSnapshot } from '@/api/gamification';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { STR } from '@/ui/strings';
import {
  achievementsQueryOptions,
  gamificationKeys,
  gamificationQueryOptions,
  shopQueryOptions,
} from '@/features/gamification/api/queries';
import { useGamificationToastStore } from './toast-store';


export function useGamification() {
  const userId = useAuth().user?.id;
  return useQuery(gamificationQueryOptions(userId));
}

export function useAchievements() {
  const userId = useAuth().user?.id;
  return useQuery(achievementsQueryOptions(userId));
}

export function useShop() {
  const userId = useAuth().user?.id;
  return useQuery(shopQueryOptions(userId));
}


export function useResultSeen() {
  const userId = useAuth().user?.id;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: gamificationApi.markResultSeen,
    onMutate: async () => {
      const key = gamificationKeys.detail(userId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<GamificationSnapshot>(key);
      queryClient.setQueryData<GamificationSnapshot>(key, (snapshot) =>
        snapshot ? { ...snapshot, day: { ...snapshot.day, resultSeen: true } } : snapshot,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(gamificationKeys.detail(userId), context.previous);
      }
    },
    onSuccess: (snapshot) => {
      queryClient.setQueryData(gamificationKeys.detail(userId), snapshot);
    },
  });
}


export function usePurchase() {
  const userId = useAuth().user?.id;
  const queryClient = useQueryClient();
  const pushToast = useGamificationToastStore((state) => state.push);

  return useMutation({
    mutationFn: gamificationApi.purchase,
    onSuccess: (result) => {
      queryClient.setQueryData(gamificationKeys.detail(userId), result.gamification);
      queryClient.setQueryData<Awaited<ReturnType<typeof gamificationApi.shop>>>(
        gamificationKeys.shop(userId),
        (shop) =>
          shop
            ? {
                pebbles: result.pebbles,
                items: shop.items.map((item) =>
                  item.sku === result.item.sku ? result.item : item,
                ),
              }
            : shop,
      );
      pushToast({
        kind: 'purchase',
        title: STR.gamification.toast.purchase,
        description: result.item.title,
      });
      for (const event of result.events) {
        if (event.type === 'LEVEL_UP') {
          pushToast({
            kind: 'level',
            title: STR.gamification.levelup.replace('{level}', String(event.level)),
          });
        }
        if (event.type === 'ACHIEVEMENT_UNLOCKED') {
          pushToast({
            kind: 'achievement',
            title: STR.gamification.toast.achievement,
          });
        }
      }
    },
  });
}
