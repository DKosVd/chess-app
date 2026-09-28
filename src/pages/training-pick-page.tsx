import { PageHeader } from '@/components/ui/page-header';
import { BoardSkeleton } from '@/features/board/board-skeleton';
import { useAccess } from '@/features/access/use-access';
import { PickPanel } from '@/features/session/pick-panel';
import { PositionPlayer } from '@/features/session/position-player';
import { SummaryPanel } from '@/features/session/summary-panel';
import { FREE_TRAINING_CATEGORIES, TRAINING_CATEGORIES } from '@/features/session/constants';
import { useSessionFlow } from '@/features/session/use-session-flow';
import { STR } from '@/ui/strings';


export function TrainingPickPage() {
  const flow = useSessionFlow();
  const access = useAccess();
  const categories = access.canAccess('trainingCategories')
    ? TRAINING_CATEGORIES
    : FREE_TRAINING_CATEGORIES;

  if (flow.phase === 'starting') return <BoardSkeleton />;

  if (flow.phase === 'running' && flow.session) {
    return (
      <PositionPlayer
        key={`${flow.session.id}-${flow.index}`}
        positionId={flow.session.positionIds[flow.index]}
        index={flow.index}
        total={flow.total}
        
        pageMeta={<PageHeader compact title={STR.training.title} />}
        onAttempt={(attempt) => flow.onAttempt(attempt)}
        
        onRevealNext={flow.advance}
        
        exit={{ label: STR.session.exit, onExit: flow.backHome }}
      />
    );
  }

  if (flow.phase === 'summary' && flow.summary) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={STR.training.title} />
        <SummaryPanel
          solved={flow.summary.solved}
          total={flow.summary.total}
          skipped={flow.summary.skipped}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={STR.training.title} />
      
      <div className="max-w-4xl">
        <PickPanel
          categories={categories}
          onStart={(category, volume) => void flow.startTraining(category, volume)}
        />
      </div>
    </div>
  );
}
