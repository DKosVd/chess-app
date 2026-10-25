import { Heart } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function FavouriteButton({
  active,
  pending,
  onToggle,
  className,
}: {
  active: boolean;
  pending: boolean;
  onToggle: () => void;
  
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? STR.review.favouriteOn : STR.review.favouriteOff}
      disabled={pending}
      onClick={onToggle}
      className={cn(
        
        'hit-target grid size-8 place-items-center rounded-md border transition-colors',
        active
          ? 'border-live-edge bg-live-soft text-live-text'
          : 'border-border bg-surface text-ink-3 hover:bg-surface-2 hover:text-ink',
        pending && 'cursor-wait opacity-60',
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn('size-4', active && 'fill-current')} />
    </button>
  );
}
