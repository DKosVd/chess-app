


export function mondayIso(): string {
  const d = new Date();
  const day = d.getDay() || 7; 
  const monday = new Date(d);
  monday.setDate(d.getDate() - day + 1);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const dayN = String(monday.getDate()).padStart(2, '0');
  return `${y}-${m}-${dayN}`;
}


export function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(5, 10);
  const day = String(d.getDate()).padStart(2, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}.${m}`;
}


export function formatDelta(delta: number): string {
  const rounded = Math.round(delta);
  if (rounded > 0) return `+${rounded}`;
  return `${rounded}`;
}
