import type { ReactNode } from 'react';
import type { Idea, MasterGame } from '@/api/catalog';
import { PositionNotice } from '@/features/session/components/position-player';
import { VideoBlock } from '@/features/video/components/video-block';
import { videoSourceOf } from '@/features/video/utils/video-source';
import { STR } from '@/ui/strings';
import { TreeViewer, TreeViewerHeader } from '@/features/board/components/tree-viewer';
import { useTreeLine } from '@/features/catalog/hooks/use-tree-line';


export function CatalogTree({
  source,
  title,
  description,
  videoTitle,
  back,
  onRefresh,
}: {
  source: Idea | MasterGame;
  title: string;
  description?: string | null;
  
  videoTitle: string;
  
  back: ReactNode;
  
  onRefresh?: () => void;
}) {
  const line = useTreeLine(source);
  
  
  
  const video = videoSourceOf(source);

  if (!line) {
    return (
      <div className="flex flex-col items-start gap-3">
        
        <TreeViewerHeader title={title} description={description} back={back} />
        <PositionNotice text={STR.treeViewer.noLine} />
      </div>
    );
  }

  return (
    <TreeViewer
      title={title}
      description={description}
      tree={line.tree}
      startFen={line.fen}
      back={back}
      
      video={video ? <VideoBlock source={video} title={videoTitle} onRefresh={onRefresh} /> : null}
    />
  );
}
