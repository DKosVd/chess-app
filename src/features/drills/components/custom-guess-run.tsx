import { useMemo, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import type { DrillColor, DrillFilter } from '@/api/drills';
import type { TaskExit } from '@/features/task-actions/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { drillHub } from '@/features/drills/constants';
import { useDrillRound } from '@/features/drills/hooks/use-drill-round';
import { customDrillItem, DEFAULT_CUSTOM_COLOR } from '@/features/drills/utils/custom-game';
import { DrillGuess } from './drill-guess';
import { DrillNotice } from './drill-notice';


export function CustomGuessRun({
  pgn,
  filter,
  header,
}: {
  
  pgn: string;
  
  filter: DrillFilter;
  
  header?: ReactNode;
}) {
  const [, navigate] = useLocation();
  
  const { round, nextRound } = useDrillRound();
  const hub = drillHub('GUESS');
  
  const side: DrillColor = filter.color ?? DEFAULT_CUSTOM_COLOR;
  
  const custom = useMemo(() => customDrillItem(pgn, side), [pgn, side]);

  
  const exit: TaskExit = useMemo(
    () => ({ label: STR.drills.back, onExit: () => navigate(ROUTES.trainingRoom) }),
    [navigate],
  );

  if (!custom.ok) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <DrillNotice
          text={STR.drills.customGame.errors[custom.error]}
          action={{ href: hub.href, label: STR.drills.setupTitle }}
        />
      </div>
    );
  }

  return (
    <DrillGuess
      
      key={`${custom.item.id}:${side}:${round}`}
      item={custom.item}
      source="custom"
      header={header}
      exit={exit}
      onNext={nextRound}
    />
  );
}
