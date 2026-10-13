import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { playableMediaUrl } from '@/lib/media-url';
import { coverSourceOf, type CoverFields } from '@/features/catalog/utils/cover-source';
import { mediaQueryOptions } from '@/features/catalog/api/queries';


export function useCover(owner: CoverFields): { url: string; onError: () => void } | null {
  const source = coverSourceOf(owner);
  const query = useQuery({
    ...mediaQueryOptions(source?.kind === 'media' ? source.mediaId : ''),
    enabled: source?.kind === 'media',
  });
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const asked = useRef(false);

  const url =
    source?.kind === 'media'
      ? playableMediaUrl((query.data?.url ?? '').trim())
      : (source?.url ?? null);

  if (!url || url === failedUrl) return null;

  
  const onError = () => {
    setFailedUrl(url);

    if (source?.kind === 'media' && !asked.current) {
      asked.current = true;
      void query.refetch();
    }
  };

  return { url, onError };
}
