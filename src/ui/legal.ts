
import legal from './legal.json';


export type LegalBlock =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul'; items: string[] };


export interface LegalDocument {
  
  title: string;
  
  subtitle: string;
  
  place?: string;
  blocks: LegalBlock[];
}

export interface LegalData {
  
  revision: string;
  documents: Record<string, LegalDocument>;
}

export const LEGAL = legal as unknown as LegalData;
