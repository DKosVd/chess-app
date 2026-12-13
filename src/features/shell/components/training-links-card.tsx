import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { HomeCard, HomeCardRow } from '@/features/shell/components/home-card';
import {
  CrownIcon,
  CupIcon,
  PracticeIcon,
  PuzzleIcon,
} from '@/features/shell/components/home-card-icons';


export function TrainingLinksCard() {
  return (
    <HomeCard title={STR.nav.trainingRoom} hint={STR.catalog.cardLead}>
      <HomeCardRow
        href={ROUTES.trainDrills}
        title={STR.nav.trainDrills}
        hint={STR.home.trainingHints.trainDrills}
        tile="bg-accent-soft"
        icon={PracticeIcon}
      />
      <HomeCardRow
        href={ROUTES.trainMasterMoves}
        title={STR.nav.trainMasterMoves}
        hint={STR.home.trainingHints.trainMasterMoves}
        tile="bg-caution-soft"
        icon={CrownIcon}
      />
      <HomeCardRow
        href={ROUTES.trainPuzzles}
        title={STR.nav.trainPuzzles}
        hint={STR.home.trainingHints.trainPuzzles}
        tile="bg-miss-soft"
        icon={PuzzleIcon}
      />
      <HomeCardRow
        href={ROUTES.challenge}
        title={STR.nav.challenge}
        hint={STR.home.trainingHints.trainChallenge}
        tile="bg-good-soft"
        icon={CupIcon}
      />
    </HomeCard>
  );
}
