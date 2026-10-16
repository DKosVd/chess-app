import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { reviewDueQueryOptions } from '@/features/review/api/queries';


export type ReviewAccess = 'checking' | 'solvable' | 'readonly';

export function useReviewAccess(userId: string | undefined, positionId: string): ReviewAccess {
  const due = useQuery(reviewDueQueryOptions(userId));
  const [access, setAccess] = useState<ReviewAccess>('checking');
  
  const decidedRef = useRef(false);

  useEffect(() => {
    if (decidedRef.current || due.isLoading) return;
    decidedRef.current = true;
    
    
    const solvable = due.data?.some((item) => item.positionId === positionId) ?? false;
    setAccess(solvable ? 'solvable' : 'readonly');
  }, [due.isLoading, due.data, positionId]);

  return access;
}
