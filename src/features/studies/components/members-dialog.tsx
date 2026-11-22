import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { AreaLoader } from '@/components/ui/loader';
import {
  useRemoveStudyMember,
  useRestoreStudyMember,
  useStudyMembers,
  useStudyRemovedMembers,
} from '@/features/studies/hooks/use-studies';
import { formatStudyDate } from '@/features/studies/utils/format';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';


export function MembersDialog({
  id,
  open,
  onOpenChange,
}: {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const members = useStudyMembers(id, open);
  const removed = useStudyRemovedMembers(id, open);
  const remove = useRemoveStudyMember(id);
  const restore = useRestoreStudyMember(id);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const items = members.data?.items ?? [];
  const removedItems = removed.data?.items ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        layer="viewport"
        mobile="fullscreen"
        className="w-full max-w-lg"
        outsideClick="close"
      >
        <DialogTitle>
          {STR.studies.members.title}
          {members.data
            ? ` · ${members.data.total} ${pluralForm(members.data.total, STR.studies.memberForms)}`
            : null}
        </DialogTitle>

        {members.isLoading ? <AreaLoader /> : null}
        {members.isError ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.studies.members.loadError}
          </p>
        ) : null}
        {!members.isLoading && !members.isError && items.length === 0 ? (
          <p className="text-sm text-ink-2">{STR.studies.members.empty}</p>
        ) : null}

        {items.length > 0 ? (
          <ul className="flex w-full flex-col divide-y divide-border">
            {items.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center gap-2 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{member.name}</p>
                  <p className="text-xs text-ink-3">
                    {STR.studies.members.joinedPrefix} {formatStudyDate(member.joinedAt)}
                  </p>
                </div>
                {confirmId === member.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="max-w-56 text-xs text-ink-2">{STR.studies.members.removeText}</p>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      loading={remove.isPending}
                      onClick={() => {
                        remove.mutate(member.id, { onSuccess: () => setConfirmId(null) });
                      }}
                    >
                      {STR.studies.members.removeConfirm}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmId(null)}
                    >
                      {STR.studies.members.cancel}
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmId(member.id)}
                  >
                    {STR.studies.members.remove}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : null}

        {remove.isError ? (
          <p role="alert" className="text-xs text-miss-text">
            {STR.studies.members.error}
          </p>
        ) : null}

        {removedItems.length > 0 ? (
          <div className="flex w-full flex-col gap-2 border-t border-border pt-3">
            <p className="text-[13px] font-semibold text-ink">{STR.studies.members.removedTitle}</p>
            <ul className="flex w-full flex-col divide-y divide-border">
              {removedItems.map((member) => (
                <li key={member.id} className="flex flex-wrap items-center gap-2 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{member.name}</p>
                    <p className="text-xs text-ink-3">
                      {STR.studies.members.removedPrefix} {formatStudyDate(member.removedAt)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={restore.isPending}
                    onClick={() => restore.mutate(member.id)}
                  >
                    {STR.studies.members.restore}
                  </Button>
                </li>
              ))}
            </ul>
            {restore.isError ? (
              <p role="alert" className="text-xs text-miss-text">
                {STR.studies.members.restoreError}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex w-full justify-end">
          <DialogClose>
            <Button type="button" variant="outline" size="sm">
              {STR.studies.members.close}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
