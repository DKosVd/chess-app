import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { catalogTabHref, type CatalogTabId } from '@/features/catalog/constants';




export function CatalogNotFound({ tab }: { tab: CatalogTabId }) {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        
        <CardTitle as="h1">{STR.catalog.notFoundTitle}</CardTitle>
        <CardDescription>{STR.catalog.notFoundText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={catalogTabHref(tab)}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.catalog.backToCatalog}
        </Link>
      </CardContent>
    </Card>
  );
}


export function CatalogLimitGate() {
  return (
    <Card className="max-w-xl border-dashed border-border-strong">
      <CardHeader>
        <CardTitle as="h1">{STR.catalog.gateTitle}</CardTitle>
        <CardDescription>{STR.catalog.gateText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.billing}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.catalog.gateCta}
        </Link>
      </CardContent>
    </Card>
  );
}


export function CatalogLoadError({
  tab,
  onRetry,
  back = true,
  
  text = STR.catalog.errorLoad,
}: {
  tab: CatalogTabId;
  onRetry: () => void;
  back?: boolean;
  text?: string;
}) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p role="alert" className="text-sm text-miss-text">
        {text}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" type="button" onClick={onRetry}>
          {STR.common.retry}
        </Button>
        {back ? (
          <Link
            href={catalogTabHref(tab)}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.catalog.backToCatalog}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
