import {
  Books,
  CaretRight,
  Lightbulb,
  Trophy,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { catalogHref, type CatalogTabId } from '@/features/catalog/constants';
import { STR } from '@/ui/strings';


function CatalogLinkRow({
  tab,
  icon: Icon,
  title,
  hint,
}: {
  tab: CatalogTabId;
  icon: PhosphorIcon;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={catalogHref(tab)}
      className="group flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
      >
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] leading-tight font-semibold text-ink">{title}</span>
        <span className="truncate text-[14px] text-ink-3">{hint}</span>
      </span>
      <CaretRight
        aria-hidden="true"
        className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}


export function CatalogLinksCard() {
  return (
    <Card data-catalog-card>
      <CardHeader className="gap-1 px-4 pt-4 pb-2">
        <CardTitle as="h2">{STR.nav.catalog}</CardTitle>
        <CardDescription>{STR.catalog.cardLead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-0.5 p-2 pt-0">
        <CatalogLinkRow
          tab="courses"
          icon={Books}
          title={STR.catalog.coursesTitle}
          hint={STR.catalog.coursesHint}
        />
        <CatalogLinkRow
          tab="ideas"
          icon={Lightbulb}
          title={STR.catalog.ideasTitle}
          hint={STR.catalog.ideasHint}
        />
        <CatalogLinkRow
          tab="games"
          icon={Trophy}
          title={STR.catalog.masterGamesTitle}
          hint={STR.catalog.masterGamesHint}
        />
      </CardContent>
    </Card>
  );
}
