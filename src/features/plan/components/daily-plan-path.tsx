import {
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
import { fenHref } from '@/features/analysis/constants';
import { blockCounts } from '@/features/plan/utils/plan-counts';
import {
  planPathLayout,
  planTrailPath,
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

function categoryIcon(themeCode: string): PhosphorIcon {
  return CATEGORY_ICONS[themeCode] ?? PuzzlePiece;
}


function CategorySign({ section }: { section: PlanPathSection }) {
  const { planned, done } = blockCounts(section.block);
  const Icon = categoryIcon(section.block.themeCode);
  const finished = planned > 0 && done >= planned;

  return (
    <div
      className="absolute left-1/2 z-10 flex w-max max-w-full -translate-x-1/2 -translate-y-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-border-strong bg-surface px-3 py-2 shadow-[var(--shadow-2)] sm:flex-nowrap sm:gap-3"
      style={{ top: section.signY }}
    >
      <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-text">
        <Icon aria-hidden="true" className="size-5" />
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface bg-accent"
        />
      </span>
      <span className="flex shrink-0 flex-col gap-0.5">
        <span className="text-[11px] font-semibold tracking-[0.16em] text-ink-3 uppercase">
          {STR.home.planCategoryLabel}
        </span>
        <h3 className="max-w-[5rem] truncate text-sm leading-tight font-semibold text-ink sm:max-w-[12rem]">
          {section.block.topic}
        </h3>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'figure shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
          finished
            ? 'border-good-edge bg-good-soft text-good-text'
            : 'border-border bg-surface-2 text-ink-2',
        )}
      >
        {planned > 0 ? `${done}/${planned}` : STR.home.planRowEmpty}
      </span>
      
      <span
        aria-hidden="true"
        className="absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-border-strong bg-surface"
      />
    </div>
  );
}


function PlanPathNode({
  node,
  onSelectTask,
}: {
  node: PlanPathPositionedNode;
  onSelectTask: (positionId: string) => void;
}) {
  const status = node.done
    ? STR.home.planPathDone
    : node.current
      ? STR.home.planStart
      : STR.home.planPathOpen;
  const label = `${node.block.topic}: ${node.position.questionTitle} — ${status}`;
  const Icon = node.done ? Check : node.current ? Play : categoryIcon(node.block.themeCode);
  const className = cn(
    'group relative grid size-16 cursor-pointer place-items-center rounded-full border-2 transition-[transform,background-color,box-shadow] duration-150 ease-out',
    node.done &&
      'border-good-edge bg-good text-on-good hover:scale-105 hover:ring-4 hover:ring-good-edge/30',
    node.current &&
      'border-accent bg-accent text-accent-ink shadow-lg ring-4 ring-accent-soft hover:scale-105',
    !node.done &&
      !node.current &&
      'border-border-strong bg-surface text-ink-2 hover:scale-105 hover:bg-surface-3 hover:text-ink',
  );

  const content = (
    <span className="flex flex-col items-center leading-none">
      <Icon aria-hidden="true" weight={node.current ? 'fill' : 'regular'} className="size-5" />
      <span className="figure mt-1 text-[11px] font-semibold">{node.number}</span>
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
      {node.done ? (
        <Link
          href={fenHref(node.position.fen)}
          aria-label={label}
          title={label}
          className={className}
        >
          {content}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => onSelectTask(node.position.id)}
          aria-label={label}
          aria-current={node.current ? 'step' : undefined}
          title={label}
          className={className}
        >
          {node.current ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 rounded-md border border-accent-edge bg-accent px-2 py-1 text-[11px] font-semibold tracking-wide text-accent-ink uppercase shadow-md"
            >
              {STR.home.planStart}
              <span
                aria-hidden="true"
                className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-accent-edge bg-accent"
              />
            </span>
          ) : null}
          {content}
        </button>
      )}
    </li>
  );
}


export function DailyPlanPath({
  blocks,
  complete,
  onSelectTask,
}: {
  blocks: readonly DailyPlanBlock[];
  complete: boolean;
  onSelectTask: (positionId: string) => void;
}) {
  const layout = planPathLayout(blocks);
  const nodes = layout.sections.flatMap((section) => section.nodes);
  const trail = planTrailPath(layout.points);
  const lastDonePoint = nodes.reduce(
    (last, node, index) => (node.done ? (layout.nodePointIndices[index] ?? last) : last),
    -1,
  );
  const litPoints = complete
    ? layout.points
    : lastDonePoint >= 0
      ? layout.points.slice(0, lastDonePoint + 1)
      : [];
  const litTrail = planTrailPath(litPoints);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-2.5">
        <p className="text-[13px] font-medium text-ink">{STR.home.planPathTitle}</p>
        <p className="text-[12px] text-ink-3">{STR.home.planPathHint}</p>
      </div>
      <div
        role="group"
        aria-label={STR.home.planPathAria}
        className="relative w-full overflow-hidden rounded-xl border border-border"
        style={{
          height: layout.height,
          backgroundColor: 'var(--surface-2)',
          backgroundImage:
            'radial-gradient(circle, color-mix(in srgb, var(--ink-3) 18%, transparent) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      >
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
            strokeDasharray="1 8"
            vectorEffect="non-scaling-stroke"
            className="text-border-strong"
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
                  <PlanPathNode key={node.position.id} node={node} onSelectTask={onSelectTask} />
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
              'grid size-14 place-items-center rounded-full border-2',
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
    </div>
  );
}
