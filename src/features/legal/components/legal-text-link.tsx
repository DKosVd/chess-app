import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { LEGAL_DOC_PATHS, LEGAL_DOC_TITLES, type LegalDocId } from '@/features/legal/constants';


export function LegalTextLink({ id, children }: { id: LegalDocId; children?: ReactNode }) {
  return (
    <Link
      href={LEGAL_DOC_PATHS[id]}
      className="text-accent-text underline underline-offset-2 hover:no-underline focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
    >
      {children ?? LEGAL_DOC_TITLES[id]}
    </Link>
  );
}
