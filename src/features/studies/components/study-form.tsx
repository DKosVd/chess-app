import { ArrowLeft } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { StudyDetail } from '@/api/studies';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TreeViewer } from '@/features/board/components/tree-viewer';
import { EmojiPicker } from '@/features/studies/components/emoji-picker';
import { useStudyForm, type StudyFormMode } from '@/features/studies/hooks/use-study-form';
import {
  STUDY_DESCRIPTION_MAX,
  STUDY_START_FEN,
  STUDY_TITLE_MAX,
} from '@/features/studies/constants';
import type { SolutionTree } from '@/api/session';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

const EMPTY_TREE: SolutionTree = { rootChildren: [] };


export function StudyForm({
  mode,
  study,
  initialPgn,
}: {
  mode: StudyFormMode;
  study?: StudyDetail;
  initialPgn?: string;
}) {
  const form = useStudyForm({ mode, study, initialPgn });
  const title = mode === 'create' ? STR.studies.form.newTitle : STR.studies.form.editTitle;
  const pgnError = form.errors.pgn?.message;
  const previewError =
    form.preview.ok || !form.values.pgn.trim()
      ? null
      : form.preview.error === 'multiple'
        ? STR.studies.form.pgnMultiple
        : form.preview.error === 'empty'
          ? STR.studies.form.pgnEmpty
          : STR.studies.form.pgnInvalid;
  const previewMoves = form.preview.ok ? form.preview.moves : null;
  const previewTree = form.preview.ok ? form.preview.tree : EMPTY_TREE;
  const previewFen = form.preview.ok ? form.preview.startFen : STUDY_START_FEN;

  const header = (
    <div className="flex min-w-0 flex-col gap-3">
      <Link
        href={mode === 'create' ? ROUTES.studies : `${ROUTES.studies}/${study?.id ?? ''}`}
        className="inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {STR.studies.view.back}
      </Link>
      <h1 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {title}
      </h1>
      <form onSubmit={form.onSubmit} className="flex min-w-0 flex-col gap-3" noValidate>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="study-title">{STR.studies.form.title}</Label>
          <Input
            id="study-title"
            maxLength={STUDY_TITLE_MAX}
            placeholder={STR.studies.form.titlePlaceholder}
            aria-invalid={form.errors.title ? true : undefined}
            aria-describedby={form.errors.title ? 'study-title-error' : undefined}
            {...form.register('title')}
          />
          {form.errors.title?.message ? (
            <p id="study-title-error" role="alert" className="text-xs text-miss-text">
              {form.errors.title.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="study-description">{STR.studies.form.description}</Label>
          <Textarea
            id="study-description"
            rows={3}
            maxLength={STUDY_DESCRIPTION_MAX}
            placeholder={STR.studies.form.descriptionPlaceholder}
            aria-invalid={form.errors.description ? true : undefined}
            aria-describedby={form.errors.description ? 'study-description-error' : undefined}
            {...form.register('description')}
          />
          {form.errors.description?.message ? (
            <p id="study-description-error" role="alert" className="text-xs text-miss-text">
              {form.errors.description.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="study-pgn">{STR.studies.form.pgn}</Label>
          <Textarea
            id="study-pgn"
            rows={9}
            className="min-h-48 font-mono text-[12px]"
            placeholder={STR.studies.form.pgnPlaceholder}
            aria-invalid={pgnError ? true : undefined}
            aria-describedby={pgnError ? 'study-pgn-error' : undefined}
            {...form.register('pgn')}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-9 cursor-pointer items-center rounded-md border border-border bg-surface px-3 text-[13px] font-medium text-ink-2 hover:bg-surface-2">
              {STR.studies.form.loadFile}
              <input
                type="file"
                accept=".pgn,text/plain,application/x-chess-pgn"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void form.loadFile(file);
                  event.target.value = '';
                }}
              />
            </label>
            {previewMoves === null ? null : (
              <span className="text-xs text-ink-3">
                {STR.studies.form.movesPrefix}: {previewMoves}
              </span>
            )}
          </div>
          {pgnError ? (
            <p id="study-pgn-error" role="alert" className="text-xs text-miss-text">
              {pgnError}
            </p>
          ) : previewError ? (
            <p role="alert" className="text-xs text-miss-text">
              {previewError}
            </p>
          ) : null}
        </div>

        <EmojiPicker
          value={form.values.emoji}
          onChange={form.setEmoji}
          error={form.errors.emoji?.message}
        />

        {mode === 'edit' ? (
          <p className="text-xs text-ink-3">{STR.studies.form.replacePgnHint}</p>
        ) : null}
        {form.serverError ? (
          <p
            role="alert"
            className="rounded-md border border-miss-border bg-miss-soft px-3 py-2 text-xs text-miss-text"
          >
            {form.serverError}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={form.isSubmitting}>
            {mode === 'create' ? STR.studies.form.submitCreate : STR.studies.form.submitSave}
          </Button>
          <Link
            href={mode === 'create' ? ROUTES.studies : `${ROUTES.studies}/${study?.id ?? ''}`}
            className={buttonVariants({ variant: 'ghost' })}
          >
            {STR.studies.form.cancel}
          </Link>
        </div>
      </form>
    </div>
  );

  return <TreeViewer title={title} tree={previewTree} startFen={previewFen} header={header} />;
}
