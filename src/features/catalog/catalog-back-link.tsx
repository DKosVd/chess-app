import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { catalogTabHref, type CatalogTabId } from './constants';


export function CatalogBackLink({ tab }: { tab: CatalogTabId }) {
  return (
    <Link
      href={catalogTabHref(tab)}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      ← {STR.catalog.backToCatalog}
    </Link>
  );
}
