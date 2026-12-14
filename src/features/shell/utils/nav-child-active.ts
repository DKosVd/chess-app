
export function navChildActive(href: string, location: string, search: string): boolean {
  const [path, query] = href.split('?');
  const pathHit = location === path || location.startsWith(`${path}/`);
  if (!pathHit) return false;
  if (query === undefined) return true;

  const want = new URLSearchParams(query);
  const have = new URLSearchParams(search);
  for (const [name, value] of want) {
    if (have.get(name) !== value) return false;
  }
  return true;
}
