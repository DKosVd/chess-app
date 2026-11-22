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
import { themeHref, themeTaskHref } from '@/features/plan/constants';
import { blockCounts } from '@/features/plan/utils/plan-counts';
import {
  PLAN_PATH_STEP,
  PLAN_PATH_TOP,
  planPathNodes,
  planPathOffset,
  planPathPoints,
  planTrailPath,
} from '@/features/plan/utils/plan-path';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const THEME_ICONS: Record<string, PhosphorIcon> = {
  tactics: Target,
  calculation: PuzzlePiece,
  strategy: Crown,
  defense: BookOpen,
  endgame: FlagCheckered,
};

function themeIcon(themeCode: string): PhosphorIcon {
  return THEME_ICONS[themeCode] ?? PuzzlePiece;
}


function ThemeChip({ block }: { block: DailyPlanBlock }) {
  const { planned, done } = blockCounts(block);
  const clickable = planned > 0;
  const Icon = themeIcon(block.themeCode);
  const content = (
    <>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="truncate">{block.topic}</span>
      <span aria-hidden="true" className="figure shrink-0 text-accent-ink-2">
        {planned > 0 ? `${done}/${planned}` : STR.home.planRowEmpty}
      </span>
    </>
  );
  const className = cn(
    'inline-flex min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]',
    clickable
      ? 'border-accent-ink/20 bg-accent-ink/10 text-accent-ink transition-colors hover:bg-accent-ink/20'
      : 'border-accent-ink/10 bg-accent-ink/5 text-accent-ink-2',
  );

  return (
    <li className="min-w-0">
      {clickable ? (
        <Link
          href={themeHref(block.themeId)}
          aria-label={block.topic}
          title={`${block.topic}: ${done}/${planned}`}
          className={className}
        >
          {content}
        </Link>
      ) : (
        <span className={className}>{content}</span>
      )}
    </li>
  );
}


function PlanPathNode({
  node,
  index,
}: {
  node: ReturnType<typeof planPathNodes>[number];
  index: number;
}) {
  const status = node.done
    ? STR.home.planPathDone
    : node.current
      ? STR.home.planStart
      : STR.home.planPathOpen;
  const label = `${node.block.topic}: ${node.position.questionTitle} — ${status}`;
  const Icon = node.done ? Check : node.current ? Play : themeIcon(node.block.themeCode);
  const className = cn(
    'group relative grid size-16 place-items-center rounded-full border-2 transition-[transform,background-color,box-shadow] duration-150 ease-out',
    node.done &&
      'border-good-edge bg-good text-on-good hover:scale-105 hover:ring-4 hover:ring-good-edge/30',
    node.current &&
      'border-accent-ink bg-accent-ink text-accent-deep shadow-lg ring-4 ring-accent-ink/20 hover:scale-105',
    !node.done &&
      !node.current &&
      'border-accent-ink/25 bg-accent-ink/10 text-accent-ink hover:scale-105 hover:bg-accent-ink/20',
  );

  return (
    <li
      className="absolute"
      style={{
        left: `calc(50% + ${planPathOffset(index)}%)`,
        top: `${PLAN_PATH_TOP + index * PLAN_PATH_STEP}px`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {node.current ? (
        <Link
          href={themeTaskHref(node.block.themeId, node.position.id)}
          aria-label={label}
          aria-current="step"
          title={label}
          className={className}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 rounded-md border border-accent-ink/30 bg-accent-ink px-2 py-1 text-[11px] font-semibold tracking-wide text-accent-deep uppercase shadow-md"
          >
            {STR.home.planStart}
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b border-accent-ink/30 bg-accent-ink"
            />
          </span>
          <span className="flex flex-col items-center leading-none">
            <Icon aria-hidden="true" weight="fill" className="size-5" />
            <span className="figure mt-1 text-[11px] font-semibold">{node.number}</span>
          </span>
        </Link>
      ) : (
        <Link
          href={
            node.done
              ? themeHref(node.block.themeId)
              : themeTaskHref(node.block.themeId, node.position.id)
          }
          aria-label={label}
          title={label}
          className={className}
        >
          <span className="flex flex-col items-center leading-none">
            <Icon aria-hidden="true" weight="regular" className="size-5" />
            <span className="figure mt-1 text-[11px] font-semibold">{node.number}</span>
          </span>
        </Link>
      )}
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
  const nodes = planPathNodes(blocks);
  const points = planPathPoints(nodes.length);
  const finish = {
    x: 50 + planPathOffset(nodes.length),
    y: PLAN_PATH_TOP + nodes.length * PLAN_PATH_STEP,
  };
  const allPoints = [...points, finish];
  const trail = planTrailPath(allPoints);
  const doneCount = nodes.filter((node) => node.done).length;
  const litPoints = complete ? allPoints : points.slice(0, doneCount);
  const litTrail = planTrailPath(litPoints);
  const height = finish.y + 64;

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-1.5 px-2.5">
        {blocks.map((block) => (
          <ThemeChip key={block.themeId} block={block} />
        ))}
      </ul>
      <div>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-2.5">
          <p className="text-[13px] font-medium text-accent-ink">{STR.home.planPathTitle}</p>
          <p className="text-[12px] text-accent-ink-2">{STR.home.planPathHint}</p>
        </div>
        <div
          className="relative mx-auto w-full max-w-[36rem] overflow-hidden rounded-xl border border-accent-ink/10"
          style={{
            height,
            backgroundImage:
              'radial-gradient(circle, color-mix(in srgb, var(--accent-ink) 13%, transparent) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 100 ${height}`}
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
              className="text-accent-ink/30"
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
          <ol aria-label={STR.home.planPathAria} className="absolute inset-0">
            {nodes.map((node, index) => (
              <PlanPathNode key={node.position.id} node={node} index={index} />
            ))}
          </ol>
          <div
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
            style={{ left: `calc(50% + ${finish.x - 50}%)`, top: finish.y }}
          >
            <span
              className={cn(
                'grid size-14 place-items-center rounded-full border-2',
                complete
                  ? 'border-gold-edge bg-gold-soft text-gold-text'
                  : 'border-accent-ink/25 bg-accent-ink/10 text-accent-ink-2',
              )}
            >
              <Trophy aria-hidden="true" className="size-6" />
            </span>
            <span className="text-[11px] text-accent-ink-2">{STR.home.planPathFinish}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
