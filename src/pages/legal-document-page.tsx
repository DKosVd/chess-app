import { LegalDocumentBlocks } from '@/features/legal/components/legal-document-blocks';
import { LegalDocumentHeader } from '@/features/legal/components/legal-document-header';
import { useLegalDocument } from '@/features/legal/hooks/use-legal-document';


export function LegalDocumentPage() {
  const legal = useLegalDocument();
  if (!legal) return null;

  return (
    <article className="flex max-w-3xl flex-col gap-5 text-base leading-7 text-ink">
      <LegalDocumentHeader document={legal.document} dateLine={legal.dateLine} />
      <LegalDocumentBlocks blocks={legal.document.blocks} />
    </article>
  );
}
