import type { ReactNode } from 'react';
import type { Idea, MasterGame } from '@/api/catalog';
import { PositionNotice } from '@/features/session/position-player';
import { STR } from '@/ui/strings';
import { TreeViewer } from './tree-viewer';
import { useTreeLine } from './use-tree-line';


export function CatalogTree({
  source,
  title,
  description,
  back,
}: {
  source: Idea | MasterGame;
  title: string;
  description?: string | null;
  
  back: ReactNode;
}) {
  const line = useTreeLine(source);

  if (!line) {
    return (
      <div className="flex flex-col items-start gap-3">
        {back}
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
    />
  );
}
