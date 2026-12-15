import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { LEGAL_DOC_PATHS, LEGAL_DOC_TITLES, LEGAL_FOOTER_DOCS } from '@/features/legal/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function LegalFooter({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <nav
      aria-label={STR.legal.footerAria}
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]', className)}
    >
      {LEGAL_FOOTER_DOCS.map((id) => (
        <Link
          key={id}
          href={LEGAL_DOC_PATHS[id]}
          className="hit-target text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
        >
          {LEGAL_DOC_TITLES[id]}
        </Link>
      ))}
      {children}
    </nav>
  );
}
