import { cn } from '@/lib/cn';
import type { CoverFields } from '@/features/catalog/utils/cover-source';
import { useCover } from '@/features/catalog/hooks/use-cover';


export function CoverImage({
  owner,
  className,
  priority = false,
  reserve = false,
  square = false,
  inset = false,
}: {
  owner: CoverFields;
  
  className?: string;
  
  square?: boolean;
  
  inset?: boolean;
  
  priority?: boolean;
  
  reserve?: boolean;
}) {
  const cover = useCover(owner);

  if (!cover && !reserve) return null;

  return (
    <div
      
      data-cover={cover ? 'image' : 'empty'}
      className={cn(
        
        
        
        
        
        
        'w-full',
        inset ? 'relative' : 'flex items-center justify-center',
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
          
          
          
          className={cn(
            'block h-auto max-h-full w-auto max-w-full object-contain',
            inset ? 'absolute inset-0 size-full rounded-lg' : 'rounded-md border border-border',
          )}
        />
      ) : (
        
        
        <span
          aria-hidden="true"
          className={cn(
            'h-full w-full bg-surface-2',
            inset ? 'rounded-lg' : 'rounded-md border border-border',
          )}
        />
      )}
    </div>
  );
}
