import { cn } from '@/lib/cn';


const CELLS = [
  false,
  true,
  false,
  false,
  true,
  false,
  false,
  false,
  false,
  false,
  false,
  true,
  false,
  false,
  true,
  false,
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('grid h-5 w-5 shrink-0 grid-cols-4 grid-rows-4 border border-ink', className)}
    >
      {CELLS.map((isFilled, index) => (
        <span key={index} className={isFilled ? 'bg-ink' : 'bg-paper'} />
      ))}
    </span>
  );
}
