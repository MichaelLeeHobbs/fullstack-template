// ===========================================
// API Client
// ===========================================
// Fetch wrapper with automatic token refresh.

import { useAuthStore } from '../stores/auth.store.js';
import { Sentry, sentryEnabled } from '../lib/sentry.js';

const API_URL = '/api/v1';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

// Refresh tokens rotate, so a second concurrent refresh sends a revoked cookie, gets 401 and
// logs the user out. Every caller shares one in-flight request.
export function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= (async () => {
    const { setAccessToken, clearAuth } = useAuthStore.getState();
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        clearAuth();
        return null;
      }
      const data = await res.json();
      setAccessToken(data.data.accessToken);
      return data.data.accessToken as string;
    } catch {
      clearAuth();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options;
  const { accessToken, clearAuth } = useAuthStore.getState();

  const makeRequest = async (token: string | null): Promise<Response> => {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    // Only set Content-Type for requests with a body (not GET/HEAD)
    // and only if the caller didn't already set one
    if (fetchOptions.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (token && !skipAuth) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(`${API_URL}${path}`, {
      ...fetchOptions,
      headers,
      credentials: 'include',
    });
  };

  let response = await makeRequest(accessToken);

  // If 401, try to refresh using httpOnly cookie (with mutex)
  if (response.status === 401 && !skipAuth) {
    try {
      const newToken = await refreshAccessToken();
      if (newToken) {
        response = await makeRequest(newToken);
      } else {
        throw new ApiError(401, 'Session expired');
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      clearAuth();
      throw new ApiError(401, 'Session expired');
    }
  }

  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError(response.status, `Request failed (${response.status})`);
    }
    return undefined as T;
  }

  const data = await response.json();

  if (!response.ok) {
    const apiError = new ApiError(response.status, data.error || 'Request failed');

    if (sentryEnabled) {
      if (response.status >= 500) {
        Sentry.captureException(apiError, { extra: { path } });
      } else if (response.status >= 400) {
        Sentry.addBreadcrumb({
          category: 'api',
          level: 'warning',
          message: `${response.status} ${path}`,
          data: { status: response.status, error: data.error },
        });
      }
    }

    throw apiError;
  }

  return data.data as T;
}

// Convenience methods
export const api = {
  get: <T>(path: string, options?: FetchOptions) =>
    apiFetch<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: FetchOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(path: string, body?: unknown, options?: FetchOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(path: string, body?: unknown, options?: FetchOptions) =>
    apiFetch<T>(path, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string, options?: FetchOptions) =>
    apiFetch<T>(path, { ...options, method: 'DELETE' }),
};

