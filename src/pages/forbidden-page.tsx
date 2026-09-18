import { ErrorPage } from '@/components/error-page';
import { BlockedPawnIllustration } from '@/components/illustrations/blocked-pawn';
import { STR } from '@/ui/strings';


export function ForbiddenPage() {
  return (
    <ErrorPage
      title={STR.forbidden.title}
      text={STR.forbidden.text}
      art={<BlockedPawnIllustration />}
    />
  );
}
