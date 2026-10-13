

const PLACEHOLDER_RE = /\{(\w+)\}/g;

export function fill(template: string, values: Record<string, string>): string {
  
  
  return template.replace(PLACEHOLDER_RE, (_, key: string) => values[key]);
}
