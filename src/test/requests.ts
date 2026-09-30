import { server } from '@/test/setup-tests';


export function watchRequests(prefixes: readonly string[]): {
  
  seen: string[];
  
  stop: () => void;
} {
  const seen: string[] = [];
  const listener = ({ request }: { request: Request }) => {
    const path = new URL(request.url).pathname.replace(/^\/api\/v1/, '');
    if (prefixes.some((prefix) => path.startsWith(prefix))) seen.push(path);
  };

  server.events.on('request:start', listener);

  return { seen, stop: () => server.events.removeListener('request:start', listener) };
}
