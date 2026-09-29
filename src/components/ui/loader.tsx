import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export type LoaderSize = 'sm' | 'md' | 'lg';

const SIZE: Record<LoaderSize, string> = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
};

export interface LoaderProps {
  
  size?: LoaderSize;
  
  label?: string;
  className?: string;
}


export function Loader({ size = 'md', label = STR.common.loading, className }: LoaderProps) {
  return (
    <span role="status" aria-live="polite" aria-busy="true" className={className}>
      <LoaderCircle
        aria-hidden="true"
        className={cn('motion-safe:animate-spin text-ink-3', SIZE[size])}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}


export function LoadingArea({
  size = 'md',
  label,
  
  className,
}: LoaderProps & { className?: string }) {
  return (
    <div className={cn('flex min-h-32 items-center justify-center', className)}>
      <Loader size={size} label={label} />
    </div>
  );
}


export function AreaLoader() {
  return <LoadingArea size="lg" className="min-h-[50dvh]" />;
}
