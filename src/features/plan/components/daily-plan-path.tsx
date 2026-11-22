import {
  ArrowsDownUp,
  BookOpen,
  Check,
  Crown,
  FlagCheckered,
  Play,
  PuzzlePiece,
  Target,
  Trophy,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { WhiteBishop } from '@/features/board-prefs/components/piece-sets/figures/white-bishop';
import { WhiteKnight } from '@/features/board-prefs/components/piece-sets/figures/white-knight';
import { WhiteQueen } from '@/features/board-prefs/components/piece-sets/figures/white-queen';
import { WhiteRook } from '@/features/board-prefs/components/piece-sets/figures/white-rook';
import { fenHref } from '@/features/analysis/constants';
import {
  PLAN_CATEGORY_TONE_FALLBACK,
  PLAN_CATEGORY_TONES,
  planTaskHref,
} from '@/features/plan/constants';
import { usePlanMapPan } from '@/features/plan/hooks/use-plan-map-pan';
import { blockCounts } from '@/features/plan/utils/plan-counts';
import {
  planPathLayout,
  planWavePath,
  planWavePeaks,
  type PlanPathPositionedNode,
  type PlanPathSection,
} from '@/features/plan/utils/plan-path';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const CATEGORY_ICONS: Record<string, PhosphorIcon> = {
  tactics: Target,
  calculation: PuzzlePiece,
  strategy: Crown,
  defense: BookOpen,
  endgame: FlagCheckered,
};


const PEAK_PIECES = [WhiteKnight, WhiteBishop, WhiteRook, WhiteQueen] as const;

const PEAK_PIECE_GAP = 11;

function categoryIcon(themeCode: string): PhosphorIcon {
  return CATEGORY_ICONS[themeCode] ?? PuzzlePiece;
}


function CategorySign({ section }: { section: PlanPathSection }) {
  const { planned, done } = blockCounts(section.block);
  const tone = PLAN_CATEGORY_TONES[section.block.themeCode] ?? PLAN_CATEGORY_TONE_FALLBACK;

  return (
    <div
      data-category-divider
      className="absolute inset-x-2 z-10 flex -translate-y-1/2 items-center gap-3"
      style={{ top: section.signY }}
    >
      <span
        aria-hidden="true"
        data-category-divider-line
        className="h-0 min-w-4 flex-1 border-t border-dashed border-border"
      />
      <div className="flex min-w-0 max-w-[80%] shrink-0 items-center justify-center gap-1.5 bg-surface px-2 py-0.5 text-center sm:gap-2 sm:px-2.5">
        <h3 className="min-w-0 text-[13px] leading-tight font-semibold text-balance text-ink">
          {section.block.topic}
        </h3>
        <span
          aria-hidden="true"
          data-category-tone={section.block.themeCode}
          className={cn(
            'figure shrink-0 rounded-full border px-1.5 py-0.5 text-[11px] font-semibold sm:px-2',
            tone,
          )}
        >
          {planned > 0 ? `${done}/${planned}` : STR.home.planRowEmpty}
        </span>
      </div>
      <span
        aria-hidden="true"
        data-category-divider-line
        className="h-0 min-w-4 flex-1 border-t border-dashed border-border"
      />
    </div>
  );
}


function PlanPathNode({ node }: { node: PlanPathPositionedNode }) {
  const status = node.done
    ? STR.home.planPathDone
    : node.current
      ? STR.home.planStart
      : STR.home.planPathOpen;
  const label = `${node.block.topic}: ${node.position.questionTitle} — ${status}`;
  const Icon = node.done ? Check : node.current ? Play : categoryIcon(node.block.themeCode);
  const className = cn(
    'group relative grid size-16 cursor-pointer place-items-center rounded-[1.2rem] border-2 transition-[transform,box-shadow,border-color,background-color,filter] duration-200 ease-out',
    
    
    
    'before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-b before:from-white/20 before:to-transparent before:opacity-70',
    'hover:brightness-95 active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2 focus-visible:outline-none',
    node.done &&
      'border-good-edge bg-gradient-to-br from-good to-good/80 text-on-good [--node-side:color-mix(in_srgb,var(--good)_55%,#000)] shadow-[0_5px_0_var(--node-side),var(--shadow-2)] active:shadow-[0_2px_0_var(--node-side),var(--shadow-1)]',
    node.current &&
      'border-accent-edge bg-gradient-to-br from-accent to-accent-hover text-accent-ink [--node-side:color-mix(in_srgb,var(--accent)_68%,#000)] shadow-[0_0_0_5px_var(--accent-soft),0_6px_0_var(--node-side),var(--shadow-2)] active:shadow-[0_0_0_5px_var(--accent-soft),0_2px_0_var(--node-side),var(--shadow-1)]',
    !node.done &&
      !node.current &&
      'border-border-strong bg-gradient-to-br from-surface-3 to-surface text-ink-2 [--node-side:var(--surface-3)] shadow-[0_5px_0_var(--node-side),var(--shadow-2)] hover:border-accent-edge hover:text-ink active:shadow-[0_2px_0_var(--node-side),var(--shadow-1)]',
  );

  const content = (
    <>
      <span className="figure relative z-10 text-[22px] leading-none font-semibold">
        {node.number}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute -top-1.5 -right-1.5 z-20 grid size-6 place-items-center rounded-full border-2 shadow-[0_2px_0_var(--node-side),var(--shadow-1)]',
          node.done && 'border-good-edge bg-surface text-good-text',
          node.current && 'border-accent-edge bg-surface text-accent-text',
          !node.done && !node.current && 'border-border-strong bg-surface text-ink-2',
        )}
      >
        <Icon aria-hidden="true" weight={node.current ? 'fill' : 'regular'} className="size-3.5" />
      </span>
    </>
  );

  return (
    <li
      className="absolute"
      style={{
        left: `calc(50% + ${node.x - 50}%)`,
        top: node.y,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <Link
        href={node.done ? fenHref(node.position.fen) : planTaskHref(node.position.id)}
        aria-label={label}
        aria-current={node.current ? 'step' : undefined}
        title={label}
        className={className}
      >
        {node.current ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 rounded-md border border-accent-edge bg-accent px-2 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap text-accent-ink uppercase shadow-[0_3px_0_var(--accent-hover),var(--shadow-1)]"
          >
            {STR.home.planStart}
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-accent-edge bg-accent"
            />
          </span>
        ) : null}
        {content}
      </Link>
    </li>
  );
}


export function DailyPlanPath({
  blocks,
  complete,
}: {
  blocks: readonly DailyPlanBlock[];
  complete: boolean;
}) {
  const layout = planPathLayout(blocks);
  const nodes = layout.sections.flatMap((section) => section.nodes);
  
  
  const focusNode = nodes.find((node) => node.current) ?? nodes.find((node) => !node.done);
  const focusY = focusNode?.y ?? (complete ? layout.finish.y : layout.height);
  const pan = usePlanMapPan(layout.height, focusY);
  
  
  
  const breaks = layout.sections.map((section) => section.signY);
  const trail = planWavePath(
    layout.height,
    layout.finish.y,
    layout.height,
    layout.finish.y,
    breaks,
  );
  const lastDoneY = nodes.reduce<number | null>((last, node) => (node.done ? node.y : last), null);
  const litTrail = complete
    ? trail
    : lastDoneY === null
      ? ''
      : planWavePath(layout.height, layout.finish.y, layout.height, lastDoneY, breaks);
  const peaks = planWavePeaks(layout.height, layout.finish.y);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={pan.viewportRef}
        role="group"
        aria-label={STR.home.planPathAria}
        aria-keyshortcuts="ArrowUp ArrowDown PageUp PageDown Home End"
        tabIndex={0}
        data-plan-map
        className={cn(
          'relative min-h-[26rem] flex-1 touch-none overflow-hidden overscroll-contain select-none focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none sm:min-h-[28rem] lg:min-h-0',
          pan.dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
        onKeyDown={pan.onKeyDown}
        onPointerDown={pan.onPointerDown}
        onPointerMove={pan.onPointerMove}
        onPointerUp={pan.onPointerUp}
        onPointerCancel={pan.onPointerCancel}
        onClickCapture={pan.onClickCapture}
      >
        <div
          data-plan-map-content
          className={cn(
            'absolute inset-x-0 top-0',
            (pan.dragging || pan.smooth) && 'will-change-transform',
            pan.smooth &&
              'transition-transform duration-200 ease-out motion-reduce:transition-none',
          )}
          style={{
            height: layout.height,
            transform: `translate3d(0, ${pan.offset}px, 0)`,
          }}
        >
          
          {peaks.map((peak, index) => {
            const Piece = PEAK_PIECES[index % PEAK_PIECES.length];
            const x = peak.x + (peak.side === 'right' ? -PEAK_PIECE_GAP : PEAK_PIECE_GAP);
            return (
              <span
                key={`${peak.side}-${peak.y}`}
                aria-hidden="true"
                data-plan-peak-piece
                className="pointer-events-none absolute z-0 -translate-x-1/2 -translate-y-1/2 opacity-35 select-none"
                style={{ left: `${x}%`, top: peak.y }}
              >
                <svg
                  viewBox="0 0 1000 1000"
                  focusable="false"
                  className={cn('size-8', peak.side === 'left' && '-scale-x-100')}
                >
                  <Piece />
                </svg>
              </span>
            );
          })}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 100 ${layout.height}`}
            preserveAspectRatio="none"
          >
            <path
              d={trail}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="text-border-strong"
              opacity="0.75"
            />
            {litTrail ? (
              <path
                d={litTrail}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="text-good"
              />
            ) : null}
          </svg>

          {layout.sections.map((section) => (
            <div key={section.block.themeId}>
              <CategorySign section={section} />
              {section.nodes.length > 0 ? (
                <ol aria-label={section.block.topic} className="contents">
                  {section.nodes.map((node) => (
                    <PlanPathNode key={node.position.id} node={node} />
                  ))}
                </ol>
              ) : null}
            </div>
          ))}

          <div
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
            style={{ left: `${layout.finish.x}%`, top: layout.finish.y }}
          >
            <span
              className={cn(
                'grid size-16 place-items-center rounded-full border-2',
                complete
                  ? 'border-gold-edge bg-gold-soft text-gold-text'
                  : 'border-border-strong bg-surface text-ink-2',
              )}
            >
              <Trophy aria-hidden="true" className="size-6" />
            </span>
            <span className="text-[11px] text-ink-3">{STR.home.planPathFinish}</span>
          </div>
        </div>

        
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-surface to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface to-transparent" />
          <span
            data-plan-drag-hint
            className="absolute top-2.5 left-2.5 grid size-8 place-items-center rounded-full border border-border-strong bg-surface/85 text-ink-3 shadow-sm backdrop-blur-sm"
          >
            <ArrowsDownUp weight="bold" className="size-4" />
          </span>
          <span className="absolute bottom-2 left-1/2 flex h-5 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-border-strong bg-surface/85 shadow-sm backdrop-blur-sm">
            <span className="h-1 w-5 rounded-full bg-ink-3/40" />
          </span>
        </div>
      </div>
    </div>
  );
}
