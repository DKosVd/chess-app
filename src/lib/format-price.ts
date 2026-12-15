
export function formatPriceCents(cents: number | null | undefined): string | null {
  if (cents == null || !Number.isFinite(cents) || cents <= 0) return null;
  const rubles = Math.floor(cents / 100);
  const kopecks = Math.trunc(cents % 100);
  const rublesText = String(rubles).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  const kopecksText = kopecks === 0 ? '' : `,${String(kopecks).padStart(2, '0')}`;
  return `${rublesText}${kopecksText}\u00A0₽`;
}
