import { Trophy } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { fenHref } from '@/features/analysis/constants';
import { planTaskHref } from '@/features/plan/constants';
import { blockCounts } from '@/features/plan/utils/plan-counts';
import {
  planPathLayout,
  planProgressSegments,
  type PlanPathPositionedNode,
  type PlanPathSection,
} from '@/features/plan/utils/plan-path';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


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
  const className = cn(
    'group relative grid size-14 cursor-pointer place-items-center transition-[filter,background-color,transform] duration-200 ease-out sm:size-[4.25rem]',
    
    
    '[clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]',
    'hover:brightness-110 active:translate-y-[2px] focus-visible:outline-none focus-visible:[filter:drop-shadow(0_0_0_2px_var(--accent-edge))]',
    node.done &&
      'bg-gradient-to-br from-good to-good/70 text-on-good [--node-side:color-mix(in_srgb,var(--good)_55%,#000)] [filter:drop-shadow(0_5px_0_var(--node-side))_drop-shadow(0_10px_16px_rgba(0,0,0,0.25))]',
    node.current &&
      'bg-gradient-to-br from-accent to-accent-hover text-accent-ink [--node-side:color-mix(in_srgb,var(--accent)_68%,#000)] [filter:drop-shadow(0_5px_0_var(--node-side))_drop-shadow(0_10px_16px_rgba(0,0,0,0.25))]',
    !node.done &&
      !node.current &&
      'bg-gradient-to-br from-surface-3 to-surface text-ink-2 [--node-side:var(--surface-3)] [filter:drop-shadow(0_5px_0_var(--node-side))_drop-shadow(0_10px_16px_rgba(0,0,0,0.25))] hover:text-ink',
  );

  const content = (
    <span className="figure relative z-10 text-[24px] leading-none font-semibold">
      {node.number}
    </span>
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
        data-plan-node
        aria-label={label}
        aria-current={node.current ? 'step' : undefined}
        title={label}
        className={className}
      >
        {pulse ? (
          <span
            aria-hidden="true"
            data-plan-pulse
            className="pointer-events-none absolute -inset-1 z-0 bg-accent-edge/15 [clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)] motion-safe:animate-pulse"
            style={{ animationDelay: `${(node.number - 2) * 180}ms` }}
          />
        ) : null}
        {node.current ? (
          <span
            aria-hidden="true"
            data-plan-start-label
            className="pointer-events-none absolute -top-7 left-1/2 z-10 -translate-x-1/2 rounded-md border border-accent-edge bg-accent px-2 py-0.5 text-[13px] leading-3 font-semibold tracking-wide whitespace-nowrap text-accent-ink uppercase shadow-[0_3px_0_var(--accent-hover),var(--shadow-1)] motion-safe:animate-[plan-start-bounce_1.6s_ease-in-out_infinite]"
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
  const current = nodes.find((node) => node.current) ?? null;
  const progressSegments = planProgressSegments(layout, complete);

  return (
    <div className="relative">
      <div role="group" aria-label={STR.home.planPathAria} data-plan-map className="relative">
        <div data-plan-map-content className="relative" style={{ height: layout.height }}>
          
          {nodes
            .filter((node) => node.number % 5 === 3)
            .map((node, index) => (
              <div
                key={node.position.id}
                className="pointer-events-none absolute z-0 size-[132px] -translate-x-1/2 -translate-y-1/2"
                style={{
                  left:
                    node.x > 50
                      ? `max(72px, calc(${node.x}% - 84px))`
                      : `min(calc(100% - 72px), calc(${node.x}% + 84px))`,
                  top: node.y,
                }}
              >
                <img
                  src="/otter.png"
                  alt=""
                  draggable={false}
                  data-plan-otter
                  data-otter-number={node.number}
                  className="size-full opacity-80 select-none"
                />
                
                {index === 0 && current ? (
                  <Link
                    href={planTaskHref(current.position.id)}
                    className="pointer-events-auto absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded-full bg-accent px-4 py-2 text-[13px] leading-none font-semibold whitespace-nowrap text-accent-ink shadow-[0_4px_0_var(--accent-hover),var(--shadow-1)] transition-transform hover:brightness-95 active:translate-y-[2px] focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
                  >
                    {STR.home.dayTaskCta}
                  </Link>
                ) : null}
              </div>
            ))}
          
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
            </div>
          ))}

          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${layout.finish.x}%`, top: layout.finish.y }}
          >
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
      </div>
    </div>
  );
}
