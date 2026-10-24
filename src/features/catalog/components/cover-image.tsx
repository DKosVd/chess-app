import { cn } from '@/lib/cn';
import type { CoverFields } from '@/features/catalog/utils/cover-source';
import { useCover } from '@/features/catalog/hooks/use-cover';


export function CoverImage({
  owner,
  className,
  priority = false,
  reserve = false,
  square = false,
}: {
  owner: CoverFields;
  
  className?: string;
  
  square?: boolean;
  
  priority?: boolean;
  
  reserve?: boolean;
}) {
  const cover = useCover(owner);

  if (!cover && !reserve) return null;

  return (
    <div
      
      data-cover={cover ? 'image' : 'empty'}
      className={cn(
        
        
        
        'flex w-full items-center justify-center',
        square ? 'aspect-square' : 'aspect-[4/3]',
        className,
      )}
    >
      {cover ? (
        <img
          src={cover.url}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          
          
          
          
          
          
          
          
          crossOrigin="anonymous"
          
          
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={cover.onError}
          
          
          className="block h-auto max-h-full w-auto max-w-full rounded-md border border-border object-contain"
        />
      ) : (
        
        <span
          aria-hidden="true"
          className="h-full w-full rounded-md border border-border bg-surface-2"
        />
      )}
    </div>
  );
}
