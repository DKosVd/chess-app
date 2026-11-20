import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useAfterStudyDelete, useStudyEditor } from '@/features/studies/hooks/use-studies';
import { studyErrorMessage } from '@/features/studies/utils/errors';
import { STR } from '@/ui/strings';


export function DeleteStudyDialog({
  id,
  title,
  open,
  onOpenChange,
}: {
  id: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const remove = useStudyEditor(id).remove;
  const afterDelete = useAfterStudyDelete();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layer="viewport" className="w-full max-w-md" outsideClick="keep">
        <DialogTitle>{STR.studies.view.deleteTitle}</DialogTitle>
        <p className="text-sm text-ink-2">{STR.studies.view.deleteText}</p>
        <p className="break-words text-sm font-medium text-ink">«{title}»</p>
        {remove.isError ? (
          <p role="alert" className="text-xs text-miss-text">
            {studyErrorMessage(remove.error)}
          </p>
        ) : null}
        <div className="flex w-full flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            loading={remove.isPending}
            onClick={() => remove.mutate(undefined, { onSuccess: afterDelete })}
          >
            {STR.studies.view.deleteConfirm}
          </Button>
          <DialogClose>
            <Button type="button" variant="outline" size="sm">
              {STR.studies.view.deleteCancel}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
