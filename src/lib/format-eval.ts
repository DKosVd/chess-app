
export function formatPawns(cp: number): string {
  const value = cp / 100;
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}`;
}
