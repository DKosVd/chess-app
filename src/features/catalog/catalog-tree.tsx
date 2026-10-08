import type { ReactNode } from 'react';
import type { Idea, MasterGame } from '@/api/catalog';
import { PositionNotice } from '@/features/session/position-player';
import { BoardVideoBlock } from '@/features/board/board-video-block';
import { videoSourceOf } from '@/features/video/video-source';
import { STR } from '@/ui/strings';
import { TreeViewer, TreeViewerHeader } from './tree-viewer';
import { useTreeLine } from './use-tree-line';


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
      
      video={
        <BoardVideoBlock source={videoSourceOf(source)} title={videoTitle} onRefresh={onRefresh} />
      }
      
      videoPane={{ source: videoSourceOf(source), title: videoTitle, onRefresh }}
    />
  );
}
