import { Check } from '@phosphor-icons/react';
import { buttonVariants } from '@/components/ui/button';
import type { ShopItem } from '@/api/gamification';
import { fill } from '@/features/gamification/utils/format';
import { shopItemColor, shopItemTitle } from '@/features/gamification/utils/labels';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ShopItemCard({
  item,
  balance,
  pending,
  onBuy,
}: {
  item: ShopItem;
  balance: number;
  pending: boolean;
  onBuy: (item: ShopItem) => void;
}) {
  const affordable = item.price <= balance;
  const missing = Math.max(0, item.price - balance);
  const title = shopItemTitle(item);

  return (
    <article
      data-shop-item={item.sku}
      data-state={item.owned ? 'owned' : affordable ? 'affordable' : 'notEnough'}
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-1)]"
    >
      <div className="relative h-24">
        {item.asset ? (
          
          <img
            src={item.asset}
            alt=""
            crossOrigin="anonymous"
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="size-full"
            style={{ backgroundColor: shopItemColor(item) }}
          />
        )}
        <span className="absolute bottom-2 left-2 rounded-full bg-surface/85 px-2 py-0.5 text-[13px] font-medium text-ink-2">
          {STR.gamification.shop.category[item.category]}
        </span>
        {item.owned ? (
          <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-surface/90 text-good-text">
            <Check aria-hidden="true" className="size-4" weight="bold" />
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {item.description ? (
            <p className="line-clamp-2 text-[14px] text-ink-2">{item.description}</p>
          ) : null}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3">
          <span
            aria-label={fill(STR.gamification.shop.priceAria, { amount: item.price })}
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink"
          >
            <span aria-hidden="true" className="size-3 rounded-full bg-gold" />
            {item.price}
          </span>
          {item.owned ? (
            <span className="text-[15px] font-medium text-good-text">
              {STR.gamification.shop.owned}
            </span>
          ) : (
            <button
              type="button"
              disabled={!affordable || pending}
              onClick={() => onBuy(item)}
              className={cn(buttonVariants({ size: 'sm' }), 'min-w-24')}
            >
              {pending
                ? STR.gamification.shop.pending
                : affordable
                  ? STR.gamification.shop.buy
                  : fill(STR.gamification.shop.notEnough, { amount: missing })}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
