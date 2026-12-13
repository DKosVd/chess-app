import {
  BookOpen,
  CaretRight,
  Horse,
  Lightbulb,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import type { CatalogTabId } from '@/features/catalog/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


const HUB_ROWS: {
  id: CatalogTabId;
  label: string;
  hint: string;
  Icon: PhosphorIcon;
  tile: string;
}[] = [
  {
    id: 'courses',
    label: STR.catalog.coursesTitle,
    hint: STR.catalog.hubCoursesHint,
    Icon: BookOpen,
    tile: 'bg-accent-soft',
  },
  {
    id: 'ideas',
    label: STR.catalog.ideasTitle,
    hint: STR.catalog.hubIdeasHint,
    Icon: Lightbulb,
    tile: 'bg-caution-soft',
  },
  {
    id: 'games',
    label: STR.catalog.masterGamesTitle,
    hint: STR.catalog.hubGamesHint,
    Icon: Horse,
    tile: 'bg-good-soft',
  },
];

export function CatalogHub({
  active,
  onSelect,
}: {
  
  active?: CatalogTabId | null;
  onSelect: (tab: CatalogTabId) => void;
}) {
  return (
    <ul aria-label={STR.catalog.tabsAria} className="flex flex-col gap-2">
      {HUB_ROWS.map(({ id, label, hint, Icon, tile }) => {
        const current = id === active;
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onSelect(id)}
              aria-current={current ? 'true' : undefined}
              className={cn(
                'flex min-h-[70px] w-full items-center gap-3 rounded-xl bg-surface p-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
                
                
                current && 'ring-1 ring-accent-edge',
              )}
            >
              <span className={cn('grid size-[50px] shrink-0 place-items-center rounded-md', tile)}>
                <Icon aria-hidden="true" className="size-6 text-ink" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] leading-tight font-semibold text-ink">
                  {label}
                </span>
                <span className="mt-1 block text-[15px] leading-snug text-ink-2">{hint}</span>
              </span>
              <CaretRight aria-hidden="true" className="size-5 shrink-0 text-ink-3" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
