import { afterEach, describe, expect, it, vi } from 'vitest';
import { refreshAccessToken } from './client.js';
import { useAuthStore } from '../stores/auth.store.js';

describe('refreshAccessToken', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shares one request between concurrent callers, because a second refresh would send a revoked token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { accessToken: 'new-token' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const [a, b] = await Promise.all([refreshAccessToken(), refreshAccessToken()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(a).toBe('new-token');
    expect(b).toBe('new-token');
    expect(useAuthStore.getState().accessToken).toBe('new-token');
  });

  it('starts a new request once the previous one has settled', async () => {
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(JSON.stringify({ success: true, data: { accessToken: 't' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
    );
    vi.stubGlobal('fetch', fetchMock);

    await refreshAccessToken();
    await refreshAccessToken();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
