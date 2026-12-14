import { useId, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';


export interface SlabProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  
  from: string;
  
  to: string;
  
  rim?: string;
  
  fade?: string;
  children?: ReactNode;
}

export function Slab({ from, to, rim, fade, className, children, ...props }: SlabProps) {
  
  
  const faceId = `slab-face-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <span
      className={cn('relative block aspect-[87/50] w-full', className)}
      style={
        {
          '--slab-from': from,
          '--slab-to': to,
          '--slab-rim': rim ?? 'color-mix(in srgb, var(--slab-to) 80%, black)',
          '--slab-fade': fade ?? 'var(--slab-from)',
        } as CSSProperties
      }
      {...props}
    >
      
      <span
        aria-hidden="true"
        data-slab-fade
        className="pointer-events-none absolute top-[50%] left-[9.2%] h-full w-[81.6%] bg-[linear-gradient(to_bottom,var(--slab-fade),transparent)]"
      />
      <svg
        viewBox="0 0 87 50"
        aria-hidden="true"
        data-slab-face
        className="relative block h-full w-full"
      >
        <defs>
          
          <linearGradient id={faceId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--slab-from)' }} />
            <stop offset="1" style={{ stopColor: 'var(--slab-to)' }} />
          </linearGradient>
        </defs>
        
        <g transform="translate(43.5 26.5) scale(1 0.626) rotate(45)">
          <rect
            x="-32"
            y="-32"
            width="64"
            height="64"
            rx="20.5"
            style={{ fill: 'var(--slab-rim)' }}
          />
        </g>
        
        <g transform="translate(43.5 24.25) scale(1 0.551) rotate(45)">
          <rect x="-32" y="-32" width="64" height="64" rx="20.5" fill={`url(#${faceId})`} />
        </g>
      </svg>
      {children === undefined || children === null ? null : (
        <span className="absolute inset-0 grid place-items-center">{children}</span>
      )}
    </span>
  );
}
