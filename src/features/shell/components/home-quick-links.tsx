import { CaretRight } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function HomeLinkCard({ href, title, hint }: { href: string; title: string; hint: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center justify-between gap-4 rounded-card bg-surface p-5 transition-colors sm:p-[30px]',
        'hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
      )}
    >
      <span className="min-w-0">
        <span className="block text-[24px] leading-tight font-bold text-ink">{title}</span>
        <span className="mt-1 block text-[18px] leading-snug font-medium text-ink-2">{hint}</span>
      </span>
      <CaretRight aria-hidden="true" className="size-6 shrink-0 text-ink-2" />
    </Link>
  );
}


export function HomeQuickLinks() {
  return (
    <section data-home-quick className="flex flex-col gap-5">
      <HomeLinkCard
        href={ROUTES.trainDrills}
        title={STR.nav.trainingRoom}
        hint={STR.home.trainingLead}
      />
      <HomeLinkCard href={ROUTES.catalog} title={STR.nav.catalog} hint={STR.catalog.cardLead} />
    </section>
  );
}
