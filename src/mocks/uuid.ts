
export function uuid(): string {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return `mock-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
