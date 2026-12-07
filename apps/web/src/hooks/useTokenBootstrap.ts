import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/auth.store.js';
import { refreshAccessToken } from '../api/client.js';

/**
 * On page reload, accessToken is not persisted (security).
 * If the user was previously authenticated, attempt a silent refresh
 * using the httpOnly refresh cookie to get a new accessToken.
 */
export function useTokenBootstrap() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const accessToken = useAuthStore((s) => s.accessToken);
  const [ready, setReady] = useState(!isAuthenticated || !!accessToken);

  useEffect(() => {
    if (!isAuthenticated || accessToken) {
      setReady(true);
      return;
    }

    let cancelled = false;

    void refreshAccessToken().then(() => {
      if (!cancelled) setReady(true);
    });

    return () => { cancelled = true; };
  }, [isAuthenticated, accessToken]);

  return ready;
}
