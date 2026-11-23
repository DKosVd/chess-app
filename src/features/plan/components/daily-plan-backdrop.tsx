import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';


const PIECES = [
  {
    src: '/pieces/default/bn.svg',
    className: '-left-10 top-[12%] size-44 -rotate-12',
  },
  {
    src: '/pieces/default/br.svg',
    className: '-left-14 bottom-[9%] size-56 rotate-6',
  },
  {
    src: '/pieces/default/bb.svg',
    className: '-right-12 top-[34%] size-40 rotate-12',
  },
  {
    src: '/pieces/default/bq.svg',
    className: '-right-16 bottom-[20%] size-52 -rotate-6',
  },
] as const;

function pieceMask(src: string): CSSProperties {
  return {
    maskImage: `url('${src}')`,
    WebkitMaskImage: `url('${src}')`,
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
  };
}

export function DailyPlanBackdrop() {
  return (
    <div
      data-plan-backdrop
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 600 900"
        preserveAspectRatio="none"
        focusable="false"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M600 0H280C240 70 330 120 300 190C260 285 390 320 350 420C320 490 430 540 600 500V0Z"
          fill="var(--accent-soft)"
          opacity="0.65"
        />
        <path
          d="M0 900V570C80 550 120 640 205 615C295 590 345 690 285 770C245 825 120 800 55 900Z"
          fill="var(--good-soft)"
          opacity="0.55"
        />
        <path
          d="M465 285C555 270 590 365 530 420C475 470 400 425 420 365C430 330 440 315 465 285Z"
          fill="var(--gold-soft)"
          opacity="0.55"
        />
      </svg>
      {PIECES.map(({ src, className }) => (
        <span
          key={src}
          data-backdrop-piece
          className={cn('absolute bg-ink/10', className)}
          style={pieceMask(src)}
        />
      ))}
    </div>
  );
}
