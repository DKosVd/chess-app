import {
  ArrowLeft,
  DownloadSimple,
  MagnifyingGlass,
  PencilSimple,
  ShareNetwork,
  Trash,
  Users,
} from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import type { StudyDetail } from '@/api/studies';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { TreeViewer } from '@/features/board/components/tree-viewer';
import { DeleteStudyDialog } from '@/features/studies/components/delete-study-dialog';
import { MembersDialog } from '@/features/studies/components/members-dialog';
import { ShareDialog } from '@/features/studies/components/share-dialog';
import { studyEditHref } from '@/features/studies/constants';
import { useStudyPgnActions } from '@/features/studies/hooks/use-studies';
import { studioTreeToSolution } from '@/features/studies/utils/studio-tree';
import { formatStudyDate } from '@/features/studies/utils/format';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function StudyView({ study }: { study: StudyDetail }) {
  const solution = useMemo(() => studioTreeToSolution(study.tree), [study.tree]);
  const pgn = useStudyPgnActions(study.id);
  const [shareOpen, setShareOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const owner = study.role === 'owner';

  const header = (
    <div className="flex min-w-0 flex-col gap-3">
      <Link
        href={ROUTES.studies}
        className="inline-flex items-center gap-1.5 text-[15px] text-ink-2 hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {STR.studies.view.back}
      </Link>

      <div className="flex min-w-0 items-start gap-3">
        <span aria-hidden="true" className="text-4xl leading-none">
          {study.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[19px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {study.title}
          </h1>
          <p className="mt-1 text-[15px] text-ink-3">
            {STR.studies.view.ownerPrefix}: {study.owner.name} · {formatStudyDate(study.updatedAt)}
          </p>
        </div>
      </div>

      {study.description ? <p className="text-[15px] text-ink-2">{study.description}</p> : null}

      {owner ? (
        <Badge
          variant={study.share?.active ? 'success' : study.share?.expiresAt ? 'warning' : 'neutral'}
        >
          {study.share?.active
            ? STR.studies.shareActive
            : study.share?.expiresAt
              ? STR.studies.shareExpired
              : STR.studies.shareNone}
        </Badge>
      ) : (
        <div className="flex flex-col gap-2">
          <Badge variant="accent">{STR.studies.view.viewerBadge}</Badge>
          <p className="text-[15px] text-ink-2">{STR.studies.view.readOnly}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={pgn.busy}
          onClick={() => void pgn.download()}
        >
          <DownloadSimple aria-hidden="true" />
          {STR.studies.view.download}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={pgn.busy}
          onClick={() => void pgn.analyze()}
        >
          <MagnifyingGlass aria-hidden="true" />
          {STR.studies.view.analyze}
        </Button>
        {owner ? (
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setShareOpen(true)}>
              <ShareNetwork aria-hidden="true" />
              {STR.studies.view.share}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setMembersOpen(true)}>
              <Users aria-hidden="true" />
              {STR.studies.view.members} · {study.membersCount}
            </Button>
            <Link
              href={studyEditHref(study.id)}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <PencilSimple aria-hidden="true" />
              {STR.studies.view.edit}
            </Link>
            <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash aria-hidden="true" />
              {STR.studies.view.delete}
            </Button>
          </>
        ) : null}
      </div>

      {pgn.error ? (
        <p role="alert" className="text-xs text-miss-text">
          {STR.studies.view.pgnUnavailable}
        </p>
      ) : null}
    </div>
  );

  return (
    <>
      <TreeViewer
        title={study.title}
        description={study.description}
        tree={solution}
        startFen={study.startFen}
        header={header}
      />
      {owner && study.share ? (
        <ShareDialog
          id={study.id}
          share={study.share}
          open={shareOpen}
          onOpenChange={setShareOpen}
        />
      ) : null}
      {owner ? (
        <MembersDialog id={study.id} open={membersOpen} onOpenChange={setMembersOpen} />
      ) : null}
      {owner ? (
        <DeleteStudyDialog
          id={study.id}
          title={study.title}
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
        />
      ) : null}
    </>
  );
}
