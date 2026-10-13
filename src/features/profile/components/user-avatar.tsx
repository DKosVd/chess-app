import { cn } from '@/lib/cn';


export function UserAvatar({
  name,
  large = false,
  className,
}: {
  name: string;
  
  large?: boolean;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-text',
        large ? 'size-12 text-lg' : 'size-7 text-xs',
        className,
      )}
    >
      {initial}
    </span>
  );
}
