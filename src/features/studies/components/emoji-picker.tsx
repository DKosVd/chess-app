import { STUDY_EMOJIS } from '@/features/studies/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export function EmojiPicker({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (emoji: string) => void;
  error?: string;
}) {
  return (
    <fieldset
      className="flex min-w-0 flex-col gap-1.5"
      aria-describedby={error ? 'study-emoji-error' : undefined}
    >
      <legend className="mb-1 text-[13px] font-medium text-ink-2">{STR.studies.form.emoji}</legend>
      <div className="grid grid-cols-8 gap-1">
        {STUDY_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-label={emoji}
            aria-pressed={value === emoji}
            onClick={() => onChange(emoji)}
            className={cn(
              'flex min-h-9 items-center justify-center rounded-md border text-lg transition-colors',
              value === emoji
                ? 'border-accent-edge bg-accent-soft'
                : 'border-transparent hover:border-border-strong hover:bg-surface-2',
            )}
          >
            {emoji}
          </button>
        ))}
      </div>
      {error ? (
        <p id="study-emoji-error" className="text-xs text-miss-text">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
