import { Link } from 'wouter';
import type { StudyCard as StudyCardData } from '@/api/studies';
import { Badge } from '@/components/ui/badge';
import { Card, CARD_HOVER } from '@/components/ui/card';
import { formatStudyDate } from '@/features/studies/utils/format';
import { studyHref } from '@/features/studies/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function StudyCard({ study }: { study: StudyCardData }) {
  const share = study.share;
  const shareLabel = !share
    ? null
    : share.active
      ? STR.studies.shareActive
      : share.expiresAt
        ? STR.studies.shareExpired
        : STR.studies.shareNone;

  return (
    <Link
      href={studyHref(study.id)}
      aria-label={`${STR.studies.card.open}: ${study.title}`}
      className="group flex h-full rounded-lg"
    >
      <Card className={cn('flex h-full w-full flex-col gap-3 p-4', CARD_HOVER)}>
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="text-3xl leading-none">
            {study.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">
              {study.title}
            </h3>
            <p className="mt-1 text-[13px] text-ink-3">
              {study.role === 'owner' ? (
                <>
                  {STR.studies.card.updatedPrefix} {formatStudyDate(study.updatedAt)}
                </>
              ) : (
                <>
                  {STR.studies.card.ownerPrefix}: {study.owner?.name ?? '—'}
                </>
              )}
            </p>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          {study.role === 'viewer' ? (
            <Badge variant="accent">{STR.studies.card.access}</Badge>
          ) : shareLabel ? (
            <Badge variant={share?.active ? 'success' : share?.expiresAt ? 'warning' : 'neutral'}>
              {shareLabel}
            </Badge>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}
