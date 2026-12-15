import { Link } from 'wouter';
import type { LegalDocument } from '@/ui/legal';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function LegalDocumentHeader({
  document,
  dateLine,
}: {
  document: LegalDocument;
  dateLine: string;
}) {
  return (
    <header className="flex flex-col gap-4">
      <Link
        href={ROUTES.home}
        className="hit-target w-fit text-[15px] text-accent-text underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        {STR.legal.back}
      </Link>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold text-ink">{document.title}</h1>
        <p className="text-lg text-ink-2">{document.subtitle}</p>
        
        <p className="flex flex-wrap items-center gap-x-4 text-[15px] text-ink-2">
          {document.place ? <span>{document.place}</span> : null}
          <span>{dateLine}</span>
        </p>
      </div>
    </header>
  );
}
