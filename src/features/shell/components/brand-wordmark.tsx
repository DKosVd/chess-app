import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function BrandWordmark({
  size = 'md',
  className,
}: {
  
  size?: 'md' | 'lg';
  className?: string;
}) {
  const [firstWord, ...restWords] = STR.appNameShort.toUpperCase().split(' ');

  return (
    <span
      role="img"
      aria-label={STR.appNameShort}
      className={cn(
        'inline-flex flex-col leading-none font-bold tracking-[0.06em] uppercase',
        size === 'lg' ? 'text-[28px]' : 'text-[17px]',
        className,
      )}
    >
      <span aria-hidden="true" className="text-ink">
        {firstWord}
      </span>
      <span aria-hidden="true" className="text-accent">
        {restWords.join(' ')}
      </span>
    </span>
  );
}
