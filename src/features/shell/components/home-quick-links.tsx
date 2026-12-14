import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function HomeQuickLinks() {
  return (
    <section
      data-home-quick
      className="grid grid-cols-2 gap-3 rounded-card bg-surface p-5 sm:p-[30px]"
    >
      <Link
        href={ROUTES.trainDrills}
        className={cn(buttonVariants({ variant: 'default' }), 'w-full justify-center')}
      >
        {STR.nav.trainDrills}
      </Link>
      <Link
        href={ROUTES.catalog}
        className={cn(buttonVariants({ variant: 'soft' }), 'w-full justify-center')}
      >
        {STR.nav.catalog}
      </Link>
    </section>
  );
}
