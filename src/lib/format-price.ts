
export function formatRubles(price: number | null | undefined): string | null {
  if (price == null || !Number.isFinite(price) || price <= 0) return null;
  const rubles = Math.round(price);
  const rublesText = String(rubles).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${rublesText}\u00A0₽`;
}
