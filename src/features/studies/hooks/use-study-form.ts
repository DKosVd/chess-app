import { useDeferredValue, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'wouter';
import type { StudyDetail } from '@/api/studies';
import { useCreateStudy, useStudyEditor } from '@/features/studies/hooks/use-studies';
import {
  STUDY_DEFAULT_EMOJI,
  STUDY_DESCRIPTION_MAX,
  STUDY_EMOJIS,
  STUDY_PGN_MAX_BYTES,
  STUDY_TITLE_MAX,
  STUDY_TITLE_MIN,
  studyHref,
} from '@/features/studies/constants';
import { pgnPreview, type PgnPreview } from '@/features/studies/utils/studio-tree';
import { studyErrorMessage } from '@/features/studies/utils/errors';
import { STR } from '@/ui/strings';

export interface StudyFormValues {
  title: string;
  description: string;
  pgn: string;
  emoji: string;
}

export type StudyFormMode = 'create' | 'edit';

interface UseStudyFormOptions {
  mode: StudyFormMode;
  study?: StudyDetail;
  initialPgn?: string;
}


function pgnBytes(value: string): number {
  return new TextEncoder().encode(value).length;
}


export function useStudyForm({ mode, study, initialPgn = '' }: UseStudyFormOptions) {
  const [, navigate] = useLocation();
  const create = useCreateStudy();
  const editor = useStudyEditor(study?.id);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<StudyFormValues>({
    defaultValues: {
      title: study?.title ?? '',
      description: study?.description ?? '',
      pgn: initialPgn,
      emoji: study?.emoji ?? STUDY_DEFAULT_EMOJI,
    },
  });

  const values = useWatch({ control }) as StudyFormValues;
  const deferredPgn = useDeferredValue(values.pgn);
  const preview: PgnPreview = useMemo(() => pgnPreview(deferredPgn), [deferredPgn]);
  const serverError = errors.root?.serverError?.message;
  const pending = create.isPending || editor.update.isPending || editor.replacePgn.isPending;

  function validate(current: StudyFormValues): boolean {
    clearErrors(['title', 'description', 'pgn', 'emoji']);
    let invalid = false;

    const title = current.title.trim();
    if (title.length < STUDY_TITLE_MIN || title.length > STUDY_TITLE_MAX || /[\n\0]/.test(title)) {
      setError('title', { type: 'validate', message: STR.studies.form.titleError });
      invalid = true;
    }
    if (current.description.length > STUDY_DESCRIPTION_MAX) {
      setError('description', { type: 'validate', message: STR.studies.form.descriptionError });
      invalid = true;
    }
    if (pgnBytes(current.pgn) > STUDY_PGN_MAX_BYTES) {
      setError('pgn', { type: 'validate', message: STR.studies.form.pgnTooLarge });
      invalid = true;
    } else {
      const check = pgnPreview(current.pgn);
      if (!check.ok) {
        setError('pgn', {
          type: 'validate',
          message:
            check.error === 'empty'
              ? STR.studies.form.pgnEmpty
              : check.error === 'multiple'
                ? STR.studies.form.pgnMultiple
                : STR.studies.form.pgnInvalid,
        });
        invalid = true;
      }
    }
    if (!(STUDY_EMOJIS as readonly string[]).includes(current.emoji)) {
      setError('emoji', { type: 'validate', message: STR.studies.form.emojiError });
      invalid = true;
    }
    return !invalid;
  }

  const onSubmit = handleSubmit(async (current) => {
    if (!validate(current)) return;
    clearErrors('root.serverError');
    const input = {
      title: current.title.trim(),
      description: current.description,
      pgn: current.pgn,
      emoji: current.emoji,
    };

    try {
      if (mode === 'create') {
        const created = await create.mutateAsync(input);
        navigate(studyHref(created.id));
        return;
      }
      if (!study) return;
      const metadataChanged =
        input.title !== study.title ||
        input.description !== study.description ||
        input.emoji !== study.emoji;
      const pgnChanged = input.pgn !== initialPgn;
      let version = study.version;

      if (metadataChanged) {
        const updated = await editor.update.mutateAsync({
          input: { title: input.title, description: input.description, emoji: input.emoji },
          version,
        });
        version = updated.version;
      }
      if (pgnChanged) {
        await editor.replacePgn.mutateAsync({ pgn: input.pgn, version });
      }
      navigate(studyHref(study.id));
    } catch (error) {
      setError('root.serverError', { type: 'server', message: studyErrorMessage(error) });
    }
  });

  async function loadFile(file: File) {
    if (file.size > STUDY_PGN_MAX_BYTES) {
      setError('pgn', { type: 'validate', message: STR.studies.form.pgnTooLarge });
      return;
    }
    try {
      setValue('pgn', await file.text(), { shouldDirty: true, shouldValidate: false });
    } catch {
      setError('pgn', { type: 'validate', message: STR.studies.form.fileUnreadable });
    }
  }

  return {
    register,
    onSubmit,
    errors,
    serverError,
    isSubmitting: isSubmitting || pending,
    values,
    preview,
    setEmoji: (emoji: string) => setValue('emoji', emoji, { shouldDirty: true }),
    
    setPgn: (pgn: string) => setValue('pgn', pgn, { shouldDirty: true, shouldValidate: false }),
    loadFile,
  };
}
