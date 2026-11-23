import { useState } from 'react';
import type { ShopCategory, ShopItem } from '@/api/gamification';
import { usePurchase, useShop } from '@/features/gamification/hooks/use-gamification';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';


export function useShopPage() {
  const query = useShop();
  const purchase = usePurchase();
  const [category, setCategory] = useState<ShopCategory>('pieces');
  const [confirm, setConfirm] = useState<ShopItem | null>(null);

  const handleBuy = (item: ShopItem) => {
    if (item.category === 'courses') {
      setConfirm(item);
      return;
    }
    purchase.mutate(item.sku);
  };

  const confirmCourse = () => {
    if (!confirm) return;
    purchase.mutate(confirm.sku, { onSettled: () => setConfirm(null) });
  };

  const items = query.data?.items.filter((item) => item.category === category) ?? [];
  const error =
    purchase.error instanceof ApiError
      ? purchase.error.code === 'INSUFFICIENT_PEBBLES'
        ? STR.gamification.shop.noPebbles
        : STR.gamification.error.title
      : null;

  return {
    query,
    purchase,
    category,
    setCategory,
    confirm,
    closeConfirm: () => setConfirm(null),
    handleBuy,
    confirmCourse,
    items,
    error,
  };
}
