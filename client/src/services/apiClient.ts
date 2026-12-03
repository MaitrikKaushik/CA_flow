const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

let authToken: string | null = localStorage.getItem('caflow_token');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('caflow_token', token);
  } else {
    localStorage.removeItem('caflow_token');
  }
}

export function getAuthToken(): string | null {
  return authToken || localStorage.getItem('caflow_token');
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string | null;
  data: T;
  error: { code: number; message: string; details?: any } | null;
  meta: Record<string, any>;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const json: ApiResponse<T> = await response.json();

    if (!response.ok || !json.success) {
      const errorMsg = json.error?.message || json.message || `HTTP ${response.status} Error`;
      const err = new Error(errorMsg);
      (err as any).status = response.status;
      (err as any).details = json.error?.details;
      throw err;
    }

    return json.data;
  } catch (err: any) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      console.warn(`[API] Server offline at ${url}. Operating in local demo mode.`);
      const offlineErr = new Error('Backend server is unreachable.');
      (offlineErr as any).isOffline = true;
      throw offlineErr;
    }
    throw err;
  }
}
