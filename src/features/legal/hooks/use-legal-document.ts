import { useLocation } from 'wouter';
import { LEGAL_DOC_DATE_KIND, legalDocOf, type LegalDocId } from '@/features/legal/constants';
import { LEGAL, type LegalDocument } from '@/ui/legal';
import { STR } from '@/ui/strings';

export interface LegalDocumentView {
  id: LegalDocId;
  document: LegalDocument;
  
  dateLine: string;
}


export function useLegalDocument(): LegalDocumentView | null {
  const [location] = useLocation();
  const id = legalDocOf(location);
  if (!id) return null;
  const template =
    LEGAL_DOC_DATE_KIND[id] === 'effective' ? STR.legal.effectiveFrom : STR.legal.revision;
  return {
    id,
    document: LEGAL.documents[id],
    dateLine: template.replace('{date}', LEGAL.revision),
  };
}
