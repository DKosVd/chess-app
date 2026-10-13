import { Link, useRoute } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { bossById } from '@/features/playground/utils/boss-profile';
import { PLAYGROUND_HREF } from '@/features/playground/constants';
import { PlaygroundFightBoard } from '@/features/playground/components/playground-fight';


function UnknownBoss() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <PageHeader title={STR.playground.title} description={STR.playground.unknownBoss} />
      <Link href={PLAYGROUND_HREF} className={cn(buttonVariants({ size: 'sm' }), 'self-start')}>
        {STR.playground.toLadderCta}
      </Link>
    </div>
  );
}


export function PlaygroundBossPage() {
  const [, params] = useRoute(ROUTES.playgroundBoss);
  const boss = bossById(params?.bossId ?? '');

  if (!boss) return <UnknownBoss />;
  
  return <PlaygroundFightBoard key={boss.id} boss={boss} />;
}
