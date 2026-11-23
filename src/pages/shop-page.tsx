import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { SHOP_CATEGORIES } from '@/features/gamification/constants';
import { PebbleCounter } from '@/features/gamification/components/level-ring';
import { ShopItemCard } from '@/features/gamification/components/shop-item-card';
import { useShopPage } from '@/features/gamification/hooks/use-shop-page';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function ShopPage() {
  const {
    query,
    purchase,
    category,
    setCategory,
    confirm,
    closeConfirm,
    handleBuy,
    confirmCourse,
    items,
    error,
  } = useShopPage();

  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <PageHeader
        title={STR.gamification.shop.title}
        actions={query.data ? <PebbleCounter amount={query.data.pebbles} /> : null}
      />

      <div role="group" aria-label={STR.gamification.shop.title} className="flex flex-wrap gap-1.5">
        {SHOP_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
              category === item
                ? 'border-accent-edge bg-accent-soft text-accent-text'
                : 'border-border bg-surface-2 text-ink-2 hover:text-ink',
            )}
          >
            {STR.gamification.shop.category[item]}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-miss-text">
          {error}
        </p>
      ) : null}

      {query.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <span
              key={index}
              className="h-64 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : query.isError ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-sm text-miss-text">
            {STR.gamification.shop.error}
          </p>
          <button
            type="button"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
            onClick={() => void query.refetch()}
          >
            {STR.gamification.shop.retry}
          </button>
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-2">{STR.gamification.shop.empty}</p>
      ) : (
        <section
          aria-label={STR.gamification.shop.category[category]}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((item) => (
            <ShopItemCard
              key={item.sku}
              item={item}
              balance={query.data?.pebbles ?? 0}
              pending={purchase.isPending && purchase.variables === item.sku}
              onBuy={handleBuy}
            />
          ))}
        </section>
      )}

      <Dialog open={confirm !== null} onOpenChange={(open) => !open && closeConfirm()}>
        <DialogContent layer="viewport" className="max-w-sm">
          <DialogTitle>{STR.gamification.shop.confirmCourse}</DialogTitle>
          <p className="mt-1 text-sm text-ink-2">{confirm?.title}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={closeConfirm}>
              {STR.gamification.shop.cancel}
            </Button>
            <Button type="button" onClick={confirmCourse} disabled={purchase.isPending}>
              {STR.gamification.shop.confirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
