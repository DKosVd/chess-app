


export const MSW_COOKIE_STORE_KEY = '__msw-cookie-store__';


export function appStorageKeys(): string[] {
  return Object.keys(localStorage).filter((key) => key !== MSW_COOKIE_STORE_KEY);
}
