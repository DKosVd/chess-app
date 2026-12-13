import { catalogHref } from '@/features/catalog/constants';
import { HomeCard, HomeCardRow } from '@/features/shell/components/home-card';
import { BookIcon, KnightIcon, LampIcon } from '@/features/shell/components/home-card-icons';
import { STR } from '@/ui/strings';


export function CatalogLinksCard() {
  return (
    <HomeCard title={STR.nav.catalog} hint={STR.catalog.cardLead}>
      <HomeCardRow
        href={catalogHref('courses')}
        title={STR.catalog.coursesTitle}
        hint={STR.catalog.hubCoursesHint}
        tile="bg-accent-soft"
        icon={BookIcon}
      />
      <HomeCardRow
        href={catalogHref('ideas')}
        title={STR.catalog.ideasTitle}
        hint={STR.catalog.hubIdeasHint}
        tile="bg-caution-soft"
        icon={LampIcon}
      />
      <HomeCardRow
        href={catalogHref('games')}
        title={STR.catalog.masterGamesTitle}
        hint={STR.catalog.hubGamesHint}
        tile="bg-good-soft"
        icon={KnightIcon}
      />
    </HomeCard>
  );
}
