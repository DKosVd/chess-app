import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gamificationApi } from '@/api/gamification';
import type { GamificationSnapshot, ShopResponse } from '@/api/gamification';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { shopItemTitle } from '@/features/gamification/utils/labels';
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
      
      
      if (result.gamification) {
        queryClient.setQueryData(gamificationKeys.detail(userId), result.gamification);
      } else {
        queryClient.setQueryData<GamificationSnapshot>(
          gamificationKeys.detail(userId),
          (snapshot) =>
            snapshot
              ? { ...snapshot, profile: { ...snapshot.profile, pebbles: result.pebbles } }
              : snapshot,
        );
      }

      const bought = queryClient
        .getQueryData<ShopResponse>(gamificationKeys.shop(userId))
        ?.items.find((item) => item.sku === result.item.sku);
      queryClient.setQueryData<ShopResponse>(gamificationKeys.shop(userId), (shop) =>
        shop
          ? {
              pebbles: result.pebbles,
              items: shop.items.map((item) =>
                item.sku === result.item.sku ? { ...item, owned: result.item.owned } : item,
              ),
            }
          : shop,
      );
      pushToast({
        kind: 'purchase',
        title: STR.gamification.toast.purchase,
        description: bought ? shopItemTitle(bought) : result.item.sku,
      });
      for (const event of result.events) {
        if (event.type === 'LEVEL_UP' && typeof event.level === 'number') {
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
