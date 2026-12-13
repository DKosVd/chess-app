import type { ReactNode } from 'react';
import { AUTH_CARD, AUTH_CARD_HINT, AUTH_CARD_TITLE } from '@/features/auth/constants';


export function AuthCard({
  title,
  hint,
  children,
}: {
  title: string;
  
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className={AUTH_CARD}>
      <h1 className={AUTH_CARD_TITLE}>{title}</h1>
      {hint ? <p className={AUTH_CARD_HINT}>{hint}</p> : null}
      <div className="mt-6 flex flex-col sm:mt-8">{children}</div>
    </section>
  );
}
