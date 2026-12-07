import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAuthStore } from '../stores/auth.store.js';
import { useTokenBootstrap } from './useTokenBootstrap.js';

describe('useTokenBootstrap', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends one refresh under StrictMode, because a second would carry the rotated-out token', async () => {
    useAuthStore.setState({ isAuthenticated: true, accessToken: null });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { accessToken: 'fresh' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useTokenBootstrap(), { wrapper: StrictMode });

    await waitFor(() => expect(result.current).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().accessToken).toBe('fresh');
  });

  it('is ready at once when there is no session to restore', () => {
    useAuthStore.setState({ isAuthenticated: false, accessToken: null });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useTokenBootstrap(), { wrapper: StrictMode });

    expect(result.current).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
