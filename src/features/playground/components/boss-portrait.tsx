import type { ReactNode } from 'react';
import { PawnShape, QueenShape } from '@/components/illustrations/pieces';
import { cn } from '@/lib/cn';
import type { BossLook, BossProfile } from '@/features/playground/utils/boss-profile';




function RookShape() {
  return (
    <g fill="currentColor">
      <rect x="-42" y="-12" width="84" height="12" rx="6" />
      <path d="M -32 -12 C -40 -40 -44 -58 -44 -70 H 44 C 44 -58 40 -40 32 -12 Z" />
      <rect x="-46" y="-84" width="92" height="16" rx="3" />
      <path d="M -46 -84 v-18 h16 v10 h14 v-10 h18 v10 h14 v-10 h16 v18 Z" />
    </g>
  );
}

function KnightShape() {
  return (
    <g fill="currentColor">
      <rect x="-40" y="-12" width="80" height="12" rx="6" />
      <path d="M -30 -12 C -38 -40 -42 -58 -40 -72 L -18 -92 L -8 -86 L -14 -70 L 20 -96 L 40 -80 C 48 -60 42 -34 30 -12 Z" />
    </g>
  );
}

function BishopShape() {
  return (
    <g fill="currentColor">
      <rect x="-36" y="-12" width="72" height="12" rx="6" />
      <path d="M -26 -12 C -34 -36 -40 -52 -40 -62 H 40 C 40 -52 34 -36 26 -12 Z" />
      <rect x="-34" y="-76" width="68" height="16" rx="4" />
      <path d="M -18 -76 C -18 -104 18 -104 18 -76 Z" />
      <circle cx="0" cy="-110" r="8" />
    </g>
  );
}

function KingShape() {
  return (
    <g fill="currentColor">
      <rect x="-44" y="-12" width="88" height="12" rx="6" />
      <path d="M -32 -12 C -40 -38 -46 -56 -46 -68 H 46 C 46 -56 40 -38 32 -12 Z" />
      <rect x="-48" y="-82" width="96" height="16" rx="4" />
      <path d="M -24 -82 C -24 -104 24 -104 24 -82 Z" />
      <path d="M -6 -108 h12 v-10 h10 v10 h12 v12 h-12 v10 h-10 v-10 h-12 Z" />
    </g>
  );
}


const BODY: Record<BossLook['piece'], { Shape: () => ReactNode; scale: number }> = {
  pawn: { Shape: PawnShape, scale: 0.67 },
  rook: { Shape: RookShape, scale: 0.62 },
  knight: { Shape: KnightShape, scale: 0.6 },
  bishop: { Shape: BishopShape, scale: 0.56 },
  queen: { Shape: QueenShape, scale: 0.4 },
  king: { Shape: KingShape, scale: 0.48 },
};


const HEAD = { cx: 60, cy: 40, r: 21 } as const;


const BODY_BASE_Y = 104;


function Eyes({ eyes }: { eyes: BossLook['eyes'] }) {
  if (eyes === 'single') {
    return (
      <g>
        <circle cx={HEAD.cx} cy={HEAD.cy - 3} r="9" className="fill-surface-2" />
        <circle cx={HEAD.cx} cy={HEAD.cy - 3} r="4" className="fill-ink" />
      </g>
    );
  }
  if (eyes === 'closed') {
    return (
      <g className="fill-none stroke-surface-2" strokeWidth="2.5" strokeLinecap="round">
        <path d="M46 39 q5 5 10 0" />
        <path d="M64 39 q5 5 10 0" />
      </g>
    );
  }
  if (eyes === 'sleepy') {
    return (
      <g className="fill-none stroke-surface-2" strokeWidth="2.5" strokeLinecap="round">
        <path d="M46 36 h12" />
        <path d="M62 36 h12" />
      </g>
    );
  }
  if (eyes === 'narrow') {
    return (
      <g className="fill-surface-2">
        <ellipse cx="52" cy="37" rx="4.5" ry="2" />
        <ellipse cx="68" cy="37" rx="4.5" ry="2" />
      </g>
    );
  }
  return (
    <g className="fill-surface-2">
      <circle cx="52" cy="37" r="4.5" />
      <circle cx="68" cy="37" r="4.5" />
    </g>
  );
}


function Brows({ brows }: { brows: BossLook['brows'] }) {
  const paths: Record<BossLook['brows'], [string, string]> = {
    raised: ['M46 28 q6 -6 12 -1', 'M62 27 q6 -5 12 1'],
    level: ['M46 28 h12', 'M62 28 h12'],
    sad: ['M46 27 q6 5 12 3', 'M62 30 q6 -2 12 -3'],
  };
  return (
    <g className="fill-none stroke-surface-2" strokeWidth="2.5" strokeLinecap="round">
      <path d={paths[brows][0]} />
      <path d={paths[brows][1]} />
    </g>
  );
}


function Mouth({ mouth }: { mouth: BossLook['mouth'] }) {
  if (mouth === 'open') return <ellipse cx="60" cy="52" rx="6" ry="5" className="fill-surface-2" />;
  if (mouth === 'grin') return <path d="M51 49 q9 10 18 0 z" className="fill-surface-2" />;
  const paths: Record<'smile' | 'flat' | 'smirk', string> = {
    smile: 'M52 50 q8 7 16 0',
    flat: 'M53 52 h14',
    smirk: 'M52 53 q7 4 14 -3',
  };
  return (
    <g className="fill-none stroke-surface-2" strokeWidth="2.5" strokeLinecap="round">
      <path d={paths[mouth]} />
    </g>
  );
}


function Badge({ badge }: { badge: BossLook['badge'] }) {
  const cut = 'fill-none stroke-surface-2';
  switch (badge) {
    case 'cap':
      return (
        <g className="fill-ink">
          <path d="M40 26 Q60 8 80 26 Z" />
          <path d="M78 25 h14" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'headscarf':
      return (
        <g className="fill-ink">
          <path d="M37 34 Q60 3 83 34 Q60 24 37 34 Z" />
          <circle cx="85" cy="34" r="4.5" />
        </g>
      );
    case 'glasses':
      return (
        <g className={cut} strokeWidth="2.5">
          <circle cx="52" cy="37" r="8" />
          <circle cx="68" cy="37" r="8" />
          <path d="M60 37 h0" />
        </g>
      );
    case 'monocle':
      return (
        <g className={cut} strokeWidth="2.5">
          <circle cx="68" cy="37" r="9" />
          <path d="M75 44 l3 12" />
        </g>
      );
    case 'crack':
      return <path d="M62 18 l-6 10 l7 5 l-5 10" className={cut} strokeWidth="2.5" />;
    case 'baton':
      return (
        <g className="stroke-ink" strokeWidth="3" strokeLinecap="round">
          <path d="M86 42 l16 -9" />
          <circle cx="104" cy="32" r="3.5" className="fill-ink" />
        </g>
      );
    case 'moustache':
      return (
        <path
          d="M50 46 q6 -6 10 0 q4 -6 10 0"
          className={cut}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
    case 'antenna':
      return (
        <g className="stroke-ink" strokeWidth="3" strokeLinecap="round">
          <path d="M60 19 v-11" />
          <circle cx="60" cy="4" r="4" className="fill-ink" />
        </g>
      );
    case 'none':
      return null;
  }
}


export function BossPortrait({ boss, className }: { boss: BossProfile; className?: string }) {
  
  if (boss.coverUrl) {
    return (
      <img
        src={boss.coverUrl}
        alt=""
        
        
        crossOrigin="anonymous"
        loading="lazy"
        decoding="async"
        data-portrait={boss.id}
        data-portrait-kind="image"
        className={cn('size-20 shrink-0 rounded-full object-cover', className)}
      />
    );
  }

  const { Shape, scale } = BODY[boss.look.piece];
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      data-portrait={boss.id}
      data-piece={boss.look.piece}
      className={cn('size-20 shrink-0', className)}
    >
      <circle
        cx="60"
        cy="60"
        r="56"
        className="fill-accent-soft stroke-accent-edge"
        strokeWidth="1.5"
      />
      
      <g className="fill-ink text-ink">
        <g transform={`translate(60 ${BODY_BASE_Y}) scale(${scale})`}>
          <Shape />
        </g>
        <circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} />
      </g>
      <Brows brows={boss.look.brows} />
      <Eyes eyes={boss.look.eyes} />
      <Mouth mouth={boss.look.mouth} />
      <Badge badge={boss.look.badge} />
    </svg>
  );
}
