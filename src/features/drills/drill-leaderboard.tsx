import { useQuery } from '@tanstack/react-query';
import { SkeletonRows, SkeletonStatus } from '@/components/skeletons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DrillKind } from '@/api/drills';
import { cn } from '@/lib/cn';
import { formatTime } from '@/lib/format-time';
import { STR } from '@/ui/strings';
import { drillStormLeaderboardQueryOptions } from './queries';


function DrillLeaderboardHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.drills.leaderboardTitle}</CardTitle>
    </CardHeader>
  );
}


function DrillLeaderboardBody({ kind, myUserId }: { kind: DrillKind; myUserId?: string }) {
  const query = useQuery(drillStormLeaderboardQueryOptions(kind));

  if (query.isPending) {
    return (
      <SkeletonStatus>
        <SkeletonRows rows={5} />
      </SkeletonStatus>
    );
  }
  if (query.isError) {
    return (
      <p role="alert" className="text-sm text-miss">
        {STR.drills.leaderboardError}
      </p>
    );
  }
  if (query.data.length === 0) {
    return <p className="text-sm text-ink-2">{STR.drills.leaderboardEmpty}</p>;
  }

  return (
    <ol className="flex flex-col gap-2">
      {query.data.map((entry) => {
        const isMe = entry.userId === myUserId;
        return (
          <li
            key={entry.userId}
            className={cn(
              'grid grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-md border px-3 py-2 text-sm',
              isMe
                ? 'border-accent/50 bg-accent-soft text-ink'
                : 'border-border bg-surface text-ink',
            )}
          >
            <span className="figure text-ink-3">{entry.rank}</span>
            <span className="truncate">
              {entry.displayName}
              {isMe && <span className="ml-2 text-[13px] text-accent">· {STR.drills.myRow}</span>}
            </span>
            <span className="figure text-[13px] text-ink-2">
              {entry.correct}/{entry.correct + entry.errors} · {formatTime(entry.timeSpentSeconds)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}


export function DrillLeaderboard({ kind, myUserId }: { kind: DrillKind; myUserId?: string }) {
  return (
    <Card className="max-w-lg">
      <DrillLeaderboardHeader />
      <CardContent>
        <DrillLeaderboardBody kind={kind} myUserId={myUserId} />
      </CardContent>
    </Card>
  );
}
