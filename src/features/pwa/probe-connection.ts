import { request } from '@/lib/api';


export async function probeConnection(): Promise<void> {
  try {
    await request('/profile');
  } catch {
    
  }
}
