import { Link, Redirect, useRoute } from 'wouter';
import { AreaLoader, LoadingArea } from '@/components/ui/loader';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useJoinStudy } from '@/features/studies/hooks/use-studies';
import { studyHref } from '@/features/studies/constants';
import { joinErrorKind } from '@/features/studies/utils/errors';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function joinCopy(kind: ReturnType<typeof joinErrorKind>): { title: string; text: string } {
  if (kind === 'revoked') {
    return { title: STR.studies.join.revoked, text: STR.studies.join.revokedText };
  }
  if (kind === 'expired') {
    return { title: STR.studies.join.expired, text: STR.studies.join.expiredText };
  }
  return { title: STR.studies.join.invalid, text: STR.studies.join.invalidText };
}

function JoinBody({ token }: { token: string }) {
  const join = useJoinStudy(token);

  if (join.isLoading)
    return <LoadingArea size="lg" label={STR.studies.join.joining} className="min-h-[50dvh]" />;
  if (join.isError) {
    const kind = joinErrorKind(join.error);
    const copy = joinCopy(kind);
    return (
      <Card className="flex max-w-md flex-col items-start gap-3 p-5">
        <h1 className="text-[17px] font-semibold text-ink">{copy.title}</h1>
        <p className="text-sm text-ink-2">{copy.text}</p>
        <div className="flex flex-wrap gap-2">
          {kind === 'invalid' || kind === 'expired' || kind === 'revoked' ? null : (
            <Button type="button" variant="outline" size="sm" onClick={() => void join.refetch()}>
              {STR.studies.join.retry}
            </Button>
          )}
          <Link
            href={ROUTES.studies}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            {STR.studies.join.toStudies}
          </Link>
        </div>
      </Card>
    );
  }
  if (join.data) return <Redirect to={studyHref(join.data.studyId)} replace />;
  return <AreaLoader />;
}


export function StudyJoinPage() {
  const [match, params] = useRoute(ROUTES.studyJoin);
  const token = match ? params?.token : undefined;
  if (!token) return <Redirect to={ROUTES.studies} replace />;
  return <JoinBody key={token} token={token} />;
}
