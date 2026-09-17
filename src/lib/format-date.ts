
export function longDate(iso: string, months: readonly string[]): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;

  const month = Number(match[2]);
  const day = Number(match[3]);
  const monthName = months[month - 1];
  if (!monthName || day < 1 || day > 31) return iso;

  return `${day} ${monthName}`;
}
