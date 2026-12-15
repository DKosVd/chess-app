import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { SITE_ORIGIN } from '@/constants';
import { legalDocOf } from '@/features/legal/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


const AUTH_SCREENS: readonly string[] = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
];

function ensureMeta(name: string): HTMLMetaElement {
  let node = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!node) {
    node = document.createElement('meta');
    node.name = name;
    document.head.append(node);
  }
  return node;
}

function setRobots(content: string | null): void {
  const node = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (content === null) {
    node?.remove();
    return;
  }
  ensureMeta('robots').content = content;
}

function setCanonical(href: string | null): void {
  const node = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href === null) {
    node?.remove();
    return;
  }
  const link = node ?? document.head.appendChild(document.createElement('link'));
  if (!node) link.rel = 'canonical';
  link.href = href;
}


export function useDocumentMeta(): void {
  const [location] = useLocation();

  useEffect(() => {
    const path = location.split('?')[0];
    const legalId = legalDocOf(path);
    ensureMeta('description').content = legalId
      ? STR.legal.metaDescription.replace('{doc}', STR.legal.docs[legalId])
      : STR.meta.description;
    setCanonical(legalId ? `${SITE_ORIGIN}${path}` : null);
    setRobots(AUTH_SCREENS.includes(path) ? 'noindex, nofollow' : null);
  }, [location]);
}
