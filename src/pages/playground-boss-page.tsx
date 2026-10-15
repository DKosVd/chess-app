import { Link, useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button, buttonVariants } from '@/components/ui/button';
import { AreaLoader } from '@/components/ui/loader';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';
import { botQueryOptions } from '@/features/playground/api/queries';
import { bossOfBot } from '@/features/playground/utils/boss-profile';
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


function PlaygroundBossBody({ id }: { id: string }) {
  const bot = useQuery(botQueryOptions(id));

  if (bot.isPending) return <AreaLoader />;

  
  
  if (bot.isError) {
    const notFound = bot.error instanceof ApiError && bot.error.status === HTTP_STATUS.NOT_FOUND;
    if (notFound) return <UnknownBoss />;

    return (
      <div className="flex flex-col gap-6 py-4 sm:py-6">
        <PageHeader title={STR.playground.title} description={STR.playground.rosterError} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" onClick={() => void bot.refetch()}>
            {STR.common.retry}
          </Button>
          <Link
            href={PLAYGROUND_HREF}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
          >
            {STR.playground.toLadderCta}
          </Link>
        </div>
      </div>
    );
  }

  if (!bot.data) return <UnknownBoss />;

  
  return <PlaygroundFightBoard key={bot.data.id} boss={bossOfBot(bot.data)} />;
}


export function PlaygroundBossPage() {
  const [, params] = useRoute(ROUTES.playgroundBoss);
  const id = params?.bossId ?? '';

  return <PlaygroundBossBody key={id} id={id} />;
}
