import { Button } from '@/components/ui/button';
import type { Idea, MasterGame } from '@/api/catalog';
import { PositionNotice } from '@/features/session/position-player';
import { STR } from '@/ui/strings';
import { TreeViewer } from './tree-viewer';
import { useTreeLine } from './use-tree-line';




function CatalogTreeHeader({ onExit }: { onExit: () => void }) {
  return (
    <Button variant="ghost" size="sm" type="button" onClick={onExit} className="self-start">
      ← {STR.treeViewer.toList}
    </Button>
  );
}


function CatalogTreeBody({
  source,
  title,
  description,
  onExit,
}: {
  source: Idea | MasterGame;
  title: string;
  description: string;
  onExit: () => void;
}) {
  const line = useTreeLine(source);

  if (!line) {
    return (
      <div className="flex flex-col items-start gap-3">
        <PositionNotice text={STR.treeViewer.noLine} />
        <Button variant="outline" size="sm" type="button" onClick={onExit}>
          {STR.treeViewer.toList}
        </Button>
      </div>
    );
  }

  return (
    <TreeViewer
      title={title}
      description={description}
      tree={line.tree}
      startFen={line.fen}
      onExit={onExit}
    />
  );
}


export function CatalogTree({
  source,
  title,
  description,
  onExit,
}: {
  source: Idea | MasterGame;
  title: string;
  description: string;
  onExit: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <CatalogTreeHeader onExit={onExit} />
      <CatalogTreeBody source={source} title={title} description={description} onExit={onExit} />
    </div>
  );
}
