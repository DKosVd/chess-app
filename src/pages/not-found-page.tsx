import { ErrorPage } from '@/components/error-page';
import { LostPawnIllustration } from '@/components/illustrations/lost-pawn';
import { STR } from '@/ui/strings';


export function NotFoundPage() {
  return (
    <ErrorPage title={STR.notFound.title} text={STR.notFound.text} art={<LostPawnIllustration />} />
  );
}
