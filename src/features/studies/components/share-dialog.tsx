import { Copy, LinkSimple, Trash } from '@phosphor-icons/react';
import { useState } from 'react';
import type { StudyShare, StudyShareResponse } from '@/api/studies';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useStudyShare } from '@/features/studies/hooks/use-studies';
import { formatStudyDeadline } from '@/features/studies/utils/format';
import { copyToClipboard } from '@/lib/clipboard';
import { STR } from '@/ui/strings';


export function ShareDialog({
  id,
  share,
  open,
  onOpenChange,
}: {
  id: string;
  share: StudyShare;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const actions = useStudyShare(id);
  const [link, setLink] = useState<StudyShareResponse | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const error = actions.create.error ?? actions.revoke.error;

  async function createLink() {
    const created = await actions.create.mutateAsync();
    setLink(created);
    setCopyState('idle');
  }

  async function copy() {
    if (!link) return;
    try {
      await copyToClipboard(link.url);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  const activeUntil = share.expiresAt ? formatStudyDeadline(share.expiresAt) : null;
  
  
  
  const hasLink = share.active || link !== null;
  const showLost = hasLink && link === null;
  const showExpired = !hasLink && share.expiresAt !== null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        layer="viewport"
        mobile="fullscreen"
        className="w-full max-w-lg"
        outsideClick="close"
      >
        <DialogTitle>{STR.studies.share.title}</DialogTitle>
        <p className="max-w-prose text-sm text-ink-2">{STR.studies.share.intro}</p>

        {link ? (
          <div className="flex w-full flex-col gap-2 rounded-md border border-border bg-surface-2 p-3">
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="break-all font-mono text-xs text-accent-text underline-offset-4 hover:underline"
            >
              {link.url}
            </a>
            <p className="text-xs text-ink-3">
              {STR.studies.share.activeUntil} {formatStudyDeadline(link.expiresAt)}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => void copy()}>
                <Copy aria-hidden="true" />
                {copyState === 'copied' ? STR.studies.share.copied : STR.studies.share.copy}
              </Button>
              {copyState === 'failed' ? (
                <p role="alert" className="text-xs text-miss-text">
                  {STR.studies.share.copyFailed}
                </p>
              ) : null}
            </div>
          </div>
        ) : showLost ? (
          <p className="text-sm text-ink-2">{STR.studies.share.lost}</p>
        ) : showExpired ? (
          <p className="text-sm text-caution-text">{STR.studies.share.expired}</p>
        ) : (
          <p className="text-sm text-ink-2">{STR.studies.share.noLink}</p>
        )}

        {activeUntil && hasLink && link === null ? (
          <p className="text-xs text-ink-3">
            {STR.studies.share.activeUntil} {activeUntil}
          </p>
        ) : null}

        {error ? (
          <p role="alert" className="text-xs text-miss-text">
            {STR.studies.share.error}
          </p>
        ) : null}

        <div className="flex w-full flex-wrap justify-end gap-2">
          {!hasLink ? (
            <Button
              type="button"
              size="sm"
              loading={actions.create.isPending}
              onClick={() => void createLink()}
            >
              <LinkSimple aria-hidden="true" />
              {showExpired ? STR.studies.share.rotate : STR.studies.share.create}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={actions.create.isPending}
              onClick={() => void createLink()}
            >
              {STR.studies.share.rotate}
            </Button>
          )}
          {hasLink ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={actions.revoke.isPending}
              onClick={() => {
                actions.revoke.mutate();
                setLink(null);
              }}
            >
              <Trash aria-hidden="true" />
              {STR.studies.share.revoke}
            </Button>
          ) : null}
          <DialogClose>
            <Button type="button" variant="outline" size="sm">
              {STR.studies.share.close}
            </Button>
          </DialogClose>
        </div>
        <p className="text-[11px] leading-relaxed text-ink-3">{STR.studies.share.revokeHint}</p>
      </DialogContent>
    </Dialog>
  );
}
