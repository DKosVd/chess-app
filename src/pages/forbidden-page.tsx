import { ErrorPage, ErrorPageLink } from '@/components/error-page';
import { BlockedPawnIllustration } from '@/components/illustrations/blocked-pawn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function ForbiddenPage() {
  return (
    <ErrorPage
      title={STR.forbidden.title}
      text={STR.forbidden.text}
      art={<BlockedPawnIllustration />}
      actions={
        <>
          <ErrorPageLink href={ROUTES.login}>{STR.nav.login}</ErrorPageLink>
          <ErrorPageLink href={ROUTES.home} variant="ghost">
            {STR.common.backHome}
          </ErrorPageLink>
        </>
      }
    />
  );
}
