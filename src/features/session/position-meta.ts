import type { Position } from '@/api/session';


export function positionMeta(position: Position): string | undefined {
  const parts = [position.topic, position.subtopic].filter(
    (part): part is string => typeof part === 'string' && part.trim() !== '',
  );
  return parts.length > 0 ? parts.join(' · ') : undefined;
}
