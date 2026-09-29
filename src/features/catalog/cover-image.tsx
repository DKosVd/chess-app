import { cn } from '@/lib/cn';
import type { CoverFields } from '@/features/catalog/cover-source';
import { useCover } from '@/features/catalog/use-cover';


export function CoverImage({
  owner,
  className,
  priority = false,
}: {
  owner: CoverFields;
  className?: string;
  
  priority?: boolean;
}) {
  const cover = useCover(owner);

  if (!cover) return null;

  return (
    <img
      src={cover.url}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      
      
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      onError={cover.onError}
      className={cn('aspect-video w-full rounded-md border border-border object-cover', className)}
    />
  );
}
