import type * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/cn';


const Slider = ({
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-valuetext': ariaValueText,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  ref?: React.Ref<React.ComponentRef<typeof SliderPrimitive.Root>>;
}) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50',
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-2">
      <SliderPrimitive.Range className="absolute h-full bg-accent" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={ariaLabel}
      aria-valuetext={ariaValueText}
      className={cn(
        'relative block h-4 w-4 rounded-full border border-border-strong bg-ink',
        'before:absolute before:-inset-2 before:content-[""]',
        'focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none',
        'disabled:pointer-events-none',
      )}
    />
  </SliderPrimitive.Root>
);

export { Slider };
