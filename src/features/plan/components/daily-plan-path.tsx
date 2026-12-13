import { ChatCircleDots } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { fenHref } from '@/features/analysis/constants';
import { planTaskHref } from '@/features/plan/constants';
import { PlanFlagArt, PlanPawnArt } from '@/features/plan/components/plan-path-art';
import { blockCounts } from '@/features/plan/utils/plan-counts';
import {
  planPathLayout,
  planProgressSegments,
  type PlanPathPositionedNode,
  type PlanPathSection,
} from '@/features/plan/utils/plan-path';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const KNIGHT_ART = ['/home/knight-keyboard.png', '/home/knight-thinking.png'] as const;


function CategorySign({ section }: { section: PlanPathSection }) {
  const { planned } = blockCounts(section.block);

  return (
    <div
      data-category-divider
      className="absolute inset-x-0 z-10 flex -translate-y-1/2 items-center justify-center gap-3"
      style={{ top: section.signY }}
    >
      <span
        aria-hidden="true"
        data-category-divider-line
        className="h-0 min-w-4 flex-1 border-t border-border"
      />
      <span className="shrink-0 bg-bg px-3 text-center">
        <h3 className="text-[15px] leading-tight font-medium text-ink-2">{section.block.topic}</h3>
        {planned === 0 ? (
          <span className="block text-[13px] leading-tight text-ink-3">
            {STR.home.planRowEmpty}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        data-category-divider-line
        className="h-0 min-w-4 flex-1 border-t border-border"
      />
    </div>
  );
}


function TileFace({
  tone,
  children,
  ...rest
}: {
  tone: 'done' | 'current' | 'open';
  children?: React.ReactNode;
} & React.ComponentProps<'span'>) {
  return (
    <span className="relative block h-[44px] w-[68px] sm:h-[50px] sm:w-[86px]" {...rest}>
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[5px] left-[7px] h-[39px] w-[56px] rounded-[14px] sm:h-[50px] sm:w-[71px]',
          tone === 'open' && 'bg-border',
          tone !== 'open' && 'bg-[color-mix(in_srgb,var(--accent)_38%,var(--bg))]',
        )}
      />
      <span
        className={cn(
          'relative grid h-full w-full place-items-center rounded-[14px] ring-1 transition-[filter,transform]',
          'hover:brightness-110 active:translate-y-[2px]',
          
          
          tone === 'open' && 'bg-gradient-to-b from-surface-3 to-surface-2 text-ink-2 ring-border',
          tone === 'done' &&
            'bg-gradient-to-b from-accent/70 to-accent/45 text-accent-ink ring-transparent',
          tone === 'current' &&
            'bg-gradient-to-b from-accent to-accent-hover text-accent-ink ring-transparent',
        )}
      >
        {children}
      </span>
    </span>
  );
}


function PlanPathNode({ node, started }: { node: PlanPathPositionedNode; started: boolean }) {
  
  
  const currentStatus = started ? STR.home.planContinue : STR.home.planStart;
  const status = node.done
    ? STR.home.planPathDone
    : node.current
      ? currentStatus
      : STR.home.planPathOpen;
  const label = `${node.block.topic}: ${node.position.questionTitle} — ${status}`;
  const tone = node.done ? 'done' : node.current ? 'current' : 'open';

  return (
    <li
      className="absolute"
      style={{ left: `${node.x}%`, top: node.y, transform: 'translate(-50%, -50%)' }}
    >
      <Link
        href={node.done ? fenHref(node.position.fen) : planTaskHref(node.position.id)}
        data-plan-node
        aria-label={label}
        aria-current={node.current ? 'step' : undefined}
        title={label}
        className="block rounded-[14px] focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        {node.current ? (
          <PlanPawnArt
            data-plan-pawn
            className="pointer-events-none absolute bottom-[26px] left-1/2 z-10 h-[50px] w-[27px] -translate-x-1/2 sm:h-[57px] sm:w-[30px]"
          />
        ) : null}
        {node.current ? (
          <span
            data-plan-start-label
            className="absolute bottom-[84px] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-[5px] text-[15px] leading-4 font-semibold whitespace-nowrap text-accent-ink shadow-[var(--shadow-1)]"
          >
            {currentStatus}
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent"
            />
          </span>
        ) : null}
        <TileFace tone={tone}>
          <span className="figure text-lg leading-none font-semibold sm:text-[24px]">
            {node.number}
          </span>
        </TileFace>
      </Link>
    </li>
  );
}


function PlanPathFlag({ point }: { point: { x: number; y: number } }) {
  return (
    <div
      aria-hidden="true"
      data-plan-flag
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${point.x}%`, top: point.y }}
    >
      <TileFace tone="open">
        <PlanFlagArt className="absolute -top-[26px] left-1/2 h-[50px] w-[28px] -translate-x-1/2 sm:-top-[30px] sm:h-[57px] sm:w-[32px]" />
      </TileFace>
    </div>
  );
}


function PlanPathKnight({
  point,
  artIndex,
  current,
}: {
  point: { x: number; y: number };
  artIndex: number;
  current: PlanPathPositionedNode | null;
}) {
  const art = KNIGHT_ART[artIndex % KNIGHT_ART.length];

  return (
    <div
      aria-hidden={current ? undefined : true}
      data-plan-knight
      className="pointer-events-none absolute w-[22%] max-w-[140px] -translate-x-1/2"
      style={{ left: `${point.x}%`, top: point.y + 30 }}
    >
      <img src={art} alt="" draggable={false} className="block w-full select-none" />
      {artIndex === 0 && current ? (
        <Link
          href={planTaskHref(current.position.id)}
          className={cn(
            'pointer-events-auto absolute top-full mt-1 flex items-center gap-1.5 rounded-full bg-accent-soft px-4 py-2 text-[15px] leading-4 font-semibold whitespace-nowrap text-accent-text transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
            
            point.x > 70 ? 'right-0' : 'left-1/2 -translate-x-1/2',
          )}
        >
          <ChatCircleDots aria-hidden="true" className="size-5" />
          {STR.home.dayTaskCta}
        </Link>
      ) : null}
    </div>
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
  const current = nodes.find((node) => node.current) ?? null;
  const progressSegments = planProgressSegments(layout, complete);

  return (
    <div
      role="group"
      aria-label={STR.home.planPathAria}
      data-plan-map
      className="relative"
      style={{ height: layout.height }}
    >
      {layout.sections.map((section, index) =>
        section.knight ? (
          <PlanPathKnight
            key={section.block.themeId}
            point={section.knight}
            artIndex={index}
            current={current}
          />
        ) : null,
      )}

      {progressSegments.length > 0 ? (
        <svg
          aria-hidden="true"
          data-plan-progress-line
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          viewBox={`0 0 100 ${layout.height}`}
          preserveAspectRatio="none"
        >
          {progressSegments.map((segment, index) => (
            <line
              key={index}
              x1={segment.from.x}
              y1={segment.from.y}
              x2={segment.to.x}
              y2={segment.to.y}
              stroke="var(--good)"
              strokeWidth={3}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      ) : null}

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
          {section.flag ? <PlanPathFlag point={section.flag} /> : null}
        </div>
      ))}
    </div>
  );
}
