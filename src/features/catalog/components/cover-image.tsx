import { cn } from '@/lib/cn';
import type { CoverFields } from '@/features/catalog/utils/cover-source';
import { useCover } from '@/features/catalog/hooks/use-cover';


export function CoverImage({
  owner,
  className,
  priority = false,
  reserve = false,
}: {
  owner: CoverFields;
  className?: string;
  
  priority?: boolean;
  
  reserve?: boolean;
}) {
  const cover = useCover(owner);

  if (!cover && !reserve) return null;

  return (
    <div
      
      data-cover={cover ? 'image' : 'empty'}
      className={cn(
        'aspect-video w-full overflow-hidden rounded-md border border-border',
        !cover && 'bg-surface-2',
        className,
      )}
    >
      {cover && (
        <img
          src={cover.url}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          
          
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={cover.onError}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
