import type { ReactNode } from 'react';
import { LegalTextLink } from '@/features/legal/components/legal-text-link';
import type { LegalDocId } from '@/features/legal/constants';
import { legalSentence } from '@/features/legal/utils/legal-sentence';


export interface ConsentLink {
  id: LegalDocId;
  text: string;
}


export function ConsentSentence({
  template,
  links,
}: {
  template: string;
  links: Record<string, ConsentLink>;
}) {
  const nodes: Record<string, ReactNode> = {};
  for (const [key, link] of Object.entries(links)) {
    nodes[key] = <LegalTextLink id={link.id}>{link.text}</LegalTextLink>;
  }
  return <>{legalSentence(template, nodes)}</>;
}
