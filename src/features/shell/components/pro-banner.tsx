import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { useAccess } from '@/features/access/hooks/use-access';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function ProBanner() {
  const access = useAccess();

  if (!access.plan.tier || access.plan.isPro) return null;

  return (
    <section
      data-pro-banner
      className="relative flex min-h-[110px] flex-col items-start justify-center gap-3 overflow-hidden rounded-card bg-accent py-5 pr-[110px] pl-[30px] text-accent-ink"
    >
      <p className="text-[22px] leading-[1.15] font-semibold text-accent-ink">
        {STR.home.proBannerTitle}
      </p>
      <Link
        href={ROUTES.billing}
        className={cn(
          buttonVariants({ variant: 'default' }),
          'h-10 rounded-full bg-accent-text px-4 text-[18px] font-semibold text-[color:var(--accent-on-text)] hover:bg-accent-text/90',
        )}
      >
        {STR.home.proBannerCta}
      </Link>
      <img
        src="/home/pro-otter.png"
        alt=""
        width={180}
        height={286}
        className="pointer-events-none absolute -right-1 -bottom-6 h-[143px] w-auto select-none"
      />
    </section>
  );
}
