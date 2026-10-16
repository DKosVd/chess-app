import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { RunMood } from '@/features/plan/utils/run-summary';


const FACE_ALT: Record<RunMood, string> = {
  happy: STR.daily.runFaceHappy,
  thoughtful: STR.daily.runFaceThoughtful,
};

export function RunFace({ mood, className }: { mood: RunMood; className?: string }) {
  const happy = mood === 'happy';
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label={FACE_ALT[mood]}
      className={cn('w-24 text-ink', className)}
    >
      
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="5" />
      {happy ? (
        <>
          
          <path
            d="M38 50a9 9 0 0 1 16 0M66 50a9 9 0 0 1 16 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M40 70a24 24 0 0 0 40 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          
          <circle cx="45" cy="55" r="4.5" fill="currentColor" />
          <circle cx="75" cy="55" r="4.5" fill="currentColor" />
          <path
            d="M36 43a10 10 0 0 1 18 -2"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
          
          <path
            d="M48 78h24"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M72 78a8 8 0 0 0 8 -6"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
