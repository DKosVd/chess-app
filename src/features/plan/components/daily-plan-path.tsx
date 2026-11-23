import {
  ArrowsDownUp,
  BookOpen,
  Check,
  Crown,
  DotsSixVertical,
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
  planFillHeight,
  planPathLayout,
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


function PlanPathNode({
  node,
  started,
}: {
  node: PlanPathPositionedNode;
  
  started: boolean;
}) {
  
  
  const currentStatus = started ? STR.home.planContinue : STR.home.planStart;
  const pulse = !node.done && !node.current;
  const status = node.done
    ? STR.home.planPathDone
    : node.current
      ? currentStatus
      : STR.home.planPathOpen;
  const label = `${node.block.topic}: ${node.position.questionTitle} — ${status}`;
  const Icon = node.done ? Check : node.current ? Play : categoryIcon(node.block.themeCode);
  const className = cn(
    'group relative grid size-14 cursor-pointer place-items-center rounded-[1.1rem] border-2 transition-[transform,box-shadow,border-color,background-color,filter] duration-200 ease-out sm:size-16 sm:rounded-[1.2rem]',
    
    
    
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
          'absolute -top-1.5 -right-1.5 z-20 grid size-5 place-items-center rounded-full border-2 shadow-[0_2px_0_var(--node-side),var(--shadow-1)] sm:size-6',
          node.done && 'border-good-edge bg-surface text-good-text',
          node.current && 'border-accent-edge bg-surface text-accent-text',
          !node.done && !node.current && 'border-border-strong bg-surface text-ink-2',
        )}
      >
        <Icon
          aria-hidden="true"
          weight={node.current ? 'fill' : 'regular'}
          className="size-3 sm:size-3.5"
        />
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
        {pulse ? (
          <span
            aria-hidden="true"
            data-plan-pulse
            className="pointer-events-none absolute -inset-1 rounded-[1.35rem] border-2 border-accent-edge/30 motion-safe:animate-pulse sm:rounded-[1.45rem]"
            style={{ animationDelay: `${(node.number - 2) * 180}ms` }}
          />
        ) : null}
        {node.current ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-7 left-1/2 z-10 -translate-x-1/2 rounded-md border border-accent-edge bg-accent px-2 py-0.5 text-[11px] leading-3 font-semibold tracking-wide whitespace-nowrap text-accent-ink uppercase shadow-[0_3px_0_var(--accent-hover),var(--shadow-1)]"
          >
            {currentStatus}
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
  
  
  const started = nodes.some((node) => node.done);
  const fillHeight = planFillHeight(layout, complete);
  
  
  const focusNode = nodes.find((node) => node.current) ?? nodes.find((node) => !node.done);
  const focusY = focusNode?.y ?? (complete ? layout.finish.y : layout.height);
  const pan = usePlanMapPan(layout.height, focusY);
  
  
  const contentShift = Math.max(0, pan.viewportHeight - layout.height);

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
          'relative max-h-[26rem] touch-none overflow-hidden overscroll-contain select-none focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none sm:max-h-[28rem]',
          pan.dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
        style={{ height: layout.height }}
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
            transform: `translate3d(0, ${pan.offset + contentShift}px, 0)`,
          }}
        >
          
          <div
            aria-hidden="true"
            data-plan-progress-fill
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden transition-[height] duration-700 ease-out motion-reduce:transition-none"
            style={{
              height: fillHeight,
              maskImage: 'linear-gradient(to top, #000 calc(100% - 56px), transparent)',
              WebkitMaskImage: 'linear-gradient(to top, #000 calc(100% - 56px), transparent)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-good/20 via-good/12 to-good/8" />
          </div>
          
          {layout.sections.map((section, index) => {
            const [first, ...rest] = section.nodes;
            if (!first) return null;
            const offsetOf = (node: PlanPathPositionedNode) => Math.abs(node.x - 50);
            const maxOffset = rest.reduce(
              (max, node) => Math.max(max, offsetOf(node)),
              offsetOf(first),
            );
            
            const peakNodes = section.nodes.filter(
              (node) => Math.abs(offsetOf(node) - maxOffset) < 0.01,
            );
            const peak = peakNodes[0] ?? first;
            const peakY = peakNodes.reduce((sum, node) => sum + node.y, 0) / peakNodes.length;
            const side = peak.x > 50 ? 'left' : 'right';
            const Piece = PEAK_PIECES[index % PEAK_PIECES.length];
            return (
              <span
                key={section.block.themeId}
                aria-hidden="true"
                data-category-peak-figure
                data-piece-side={side}
                className="pointer-events-none absolute z-0 -translate-x-1/2 -translate-y-1/2 opacity-35 select-none [--figure-gap:50px] sm:[--figure-gap:54px]"
                style={{
                  left: `calc(${peak.x}% ${side === 'left' ? '-' : '+'} var(--figure-gap))`,
                  top: peakY,
                }}
              >
                <svg
                  viewBox="0 0 1000 1000"
                  focusable="false"
                  className={cn('size-8', side === 'left' && '-scale-x-100')}
                >
                  <Piece />
                </svg>
              </span>
            );
          })}
          {layout.sections.map((section) => (
            <div key={section.block.themeId}>
              <CategorySign section={section} />
              {section.nodes.length > 0 ? (
                <ol aria-label={section.block.topic} className="contents">
                  {section.nodes.map((node) => (
                    <PlanPathNode key={node.position.id} node={node} started={started} />
                  ))}
                </ol>
              ) : null}
            </div>
          ))}

          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${layout.finish.x}%`, top: layout.finish.y }}
          >
            <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-[11px] whitespace-nowrap text-ink-3">
              {STR.home.planPathFinish}
            </span>
            <span
              className={cn(
                'grid size-14 place-items-center rounded-full border-2 sm:size-16',
                complete
                  ? 'border-gold-edge bg-gold-soft text-gold-text'
                  : 'border-border-strong bg-surface text-ink-2',
              )}
            >
              <Trophy aria-hidden="true" className="size-5 sm:size-6" />
            </span>
          </div>
        </div>

        
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-surface to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface to-transparent" />
          <div data-plan-drag-hint className="absolute top-2.5 left-2.5 flex gap-1.5">
            <span className="grid size-8 place-items-center rounded-full border border-border-strong bg-surface/85 text-ink-3 shadow-sm backdrop-blur-sm">
              <ArrowsDownUp weight="bold" className="size-4" />
            </span>
            <span
              data-plan-drag-icon
              className="grid size-8 place-items-center rounded-full border border-border-strong bg-surface/85 text-ink-3 shadow-sm backdrop-blur-sm"
            >
              <DotsSixVertical weight="bold" className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
