import { type Icon as PhosphorIcon } from '@phosphor-icons/react';


export function PuzzleSectionHeader({
  id,
  icon: Icon,
  title,
  lead,
}: {
  
  id: string;
  
  icon?: PhosphorIcon;
  title: string;
  lead: string;
}) {
  return (
    <div className="flex items-start gap-3">
      {Icon ? (
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Icon className="size-4" />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-col gap-1">
        <h2 id={id} className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <p className="max-w-[68ch] text-[13px] text-ink-3">{lead}</p>
      </div>
    </div>
  );
}
