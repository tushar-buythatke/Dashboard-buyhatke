import { API_CONFIGS } from '@/config/api';

// Access token issued by POST /auth/verify (after password + OTP). Sent as
// `Authorization: Bearer <token>` on every request to our API (see installAuthFetch).

const TOKEN_KEY = 'dashboard_auth_token';
export const LOCAL_SESSION_KEY = 'dashboard_local_auth_session';

function tokenExpiryMs(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const exp = tokenExpiryMs(token);
    if (!exp || exp <= Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable */
  }
}

export function clearAuthToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
}

function isOurApi(url: string): boolean {
  return Object.values(API_CONFIGS).some((c) => url.startsWith(`${c.baseUrl}/`));
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function handleUnauthorized(): void {
  clearAuthToken();
  try {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  } catch {
    /* storage unavailable */
  }
  if (!window.location.pathname.startsWith('/login')) {
    window.location.assign('/login');
  }
}

/**
 * Patch window.fetch once so every call to our API carries the access token, without
 * touching each service/component. Tokens are never sent to other origins. A 401 with
 * code AUTH_REQUIRED (missing/expired/revoked token) logs the user out.
 */
export function installAuthFetch(): void {
  const w = window as typeof window & { __authFetchInstalled?: boolean };
  if (w.__authFetchInstalled) return;
  w.__authFetchInstalled = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = requestUrl(input);
    if (!isOurApi(url)) return originalFetch(input, init);

    let nextInit = init;
    const token = getAuthToken();
    if (token) {
      const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
      if (!headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
      nextInit = { ...init, headers };
    }

    const response = await originalFetch(input, nextInit);

    if (response.status === 401) {
      try {
        const body = await response.clone().json();
        if (body?.code === 'AUTH_REQUIRED') handleUnauthorized();
      } catch {
        /* non-JSON 401: leave it to the caller */
      }
    }
    return response;
  };
}
