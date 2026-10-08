import type { VideoSource } from '@/features/video/video-source';
import { VideoBlock } from '@/features/video/video-block';
import { useBoardSplit } from './board-extras-store';


export function BoardVideoBlock({
  source,
  title,
  defaultOpen,
  onRefresh,
}: {
  source: VideoSource | null | undefined;
  title: string;
  
  defaultOpen?: boolean;
  onRefresh?: (() => void) | undefined;
}) {
  const { split } = useBoardSplit();
  if (split && source) return null;

  return (
    <VideoBlock source={source} title={title} defaultOpen={defaultOpen} onRefresh={onRefresh} />
  );
}
