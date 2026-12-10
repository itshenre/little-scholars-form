/**
 * The real login check happens on the server (an httpOnly session cookie that
 * every staff API route verifies). The browser only remembers who is signed in
 * for display. This keeps the two in step: if the server says the session is
 * gone (expired, signed out elsewhere, account deactivated), the app returns
 * to the login screen instead of showing errors.
 */

let installed = false;

/** Calls `onExpired` whenever a staff API call comes back 401. */
export function installSessionGuard(onExpired: () => void) {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const res = await originalFetch(input, init);
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const path = new URL(url, window.location.origin).pathname;
    // A failed sign-in attempt is also a 401: that is not an expired session.
    if (res.status === 401 && path.startsWith('/api/') && path !== '/api/auth') {
      window.dispatchEvent(new Event('ls:session-expired'));
    }
    return res;
  };

  window.addEventListener('ls:session-expired', onExpired);
}

/** Asks the server who is signed in. Returns null when there is no valid session. */
export async function fetchSessionUser<T>(): Promise<T | null> {
  try {
    const res = await fetch('/api/auth', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.user as T) ?? null;
  } catch {
    return null;
  }
}

/** Clears the server-side session cookie. */
export async function signOut() {
  try {
    await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' });
  } catch {
    // Signing out locally still proceeds; the cookie expires on its own.
  }
}
