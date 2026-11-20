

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
  
  headers?: Record<string, string>;
}


const JSON_CONTENT_TYPE = /^application\/(?:[\w.+-]+\+)?json\b/i;


export const API_BASE = '/api/v1';


export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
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
    const code =
      data && typeof data === 'object' && 'code' in data
        ? String((data as { code: unknown }).code ?? '')
        : undefined;
    throw new ApiError(detail || `HTTP ${response.status}`, response.status, code);
  }

  return data as T;
}


export async function requestText(path: string, options: RequestOptions = {}): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers: options.headers,
      credentials: 'same-origin',
    });
  } catch {
    markUnreachable();
    throw new ApiError('network_error', 0);
  }

  markReachable();

  const text = await response.text();
  if (!response.ok) {
    let detail = '';
    let code: string | undefined;
    try {
      const data = JSON.parse(text) as { detail?: unknown; code?: unknown };
      detail = String(data.detail ?? '');
      code = data.code === undefined ? undefined : String(data.code);
    } catch {
      
    }
    throw new ApiError(detail || `HTTP ${response.status}`, response.status, code);
  }

  return text;
}
