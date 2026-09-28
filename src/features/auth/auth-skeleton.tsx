import { SkeletonStatus, SkeletonText } from '@/components/skeletons';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


function AuthSkeleton({ fields, withHint = false }: { fields: number; withHint?: boolean }) {
  return (
    <div
      className={
        withHint ? 'flex w-full flex-col items-center gap-4' : 'flex w-full flex-col items-center'
      }
    >
      <SkeletonStatus className="w-full max-w-sm">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <SkeletonText textClass="text-[15px] leading-tight" className="w-40" />
            <SkeletonText textClass="text-[13px]" className="w-56 max-w-full" />
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-4">
              {Array.from({ length: fields }, (_, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  <SkeletonText textClass="text-sm font-medium" className="w-24" />
                  <Skeleton className="h-10 w-full rounded-md" />
                </div>
              ))}
              <Skeleton className="h-10 w-full rounded-md" />
            </form>
          </CardContent>
        </Card>
      </SkeletonStatus>
      
      <div className="mt-5 flex w-full max-w-sm justify-center">
        <SkeletonText textClass="text-sm" className="w-40" />
      </div>
    </div>
  );
}


export function LoginSkeleton() {
  return <AuthSkeleton fields={2} withHint />;
}


export function RegisterSkeleton() {
  return <AuthSkeleton fields={3} />;
}
