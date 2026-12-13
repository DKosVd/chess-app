import type { SVGProps } from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';


export function HomeCard({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('flex flex-col gap-5 px-[30px] py-[30px]', className)}>
      <div className="flex flex-col gap-[15px]">
        <h2 className="text-[24px] leading-tight font-bold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="text-[18px] leading-snug font-medium text-ink-2">{hint}</p>
      </div>
      <ul className="flex flex-col gap-2">{children}</ul>
    </Card>
  );
}


export function HomeCardRow({
  href,
  title,
  hint,
  tile,
  icon: Icon,
}: {
  href: string;
  title: string;
  hint: string;
  
  tile: string;
  icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex min-h-[70px] items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        <span className={cn('grid size-[50px] shrink-0 place-items-center rounded-md', tile)}>
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-[18px] leading-none font-semibold text-ink">{title}</span>
          <span className="truncate text-[15px] leading-none font-medium text-ink-2">{hint}</span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="size-6 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5"
        >
          <path
            d="M9.5 6.5L15 12L9.5 17.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </li>
  );
}
