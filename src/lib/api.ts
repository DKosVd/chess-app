

import { markReachable, markUnreachable } from '@/lib/connection';


export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}


const JSON_CONTENT_TYPE = /^application\/(?:[\w.+-]+\+)?json\b/i;


export const API_BASE = '/api/v1';


export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    
    markUnreachable();
    throw new ApiError('network_error', 0);
  }

  
  markReachable();

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const isJson = JSON_CONTENT_TYPE.test(response.headers.get('content-type') ?? '');
  
  if (text && !isJson) {
    throw new ApiError('unexpected_content', response.status);
  }

  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      
      throw new ApiError('unexpected_content', response.status);
    }
  }

  if (!response.ok) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as { detail: unknown }).detail ?? '')
        : '';
    throw new ApiError(detail || `HTTP ${response.status}`, response.status);
  }

  return data as T;
}
