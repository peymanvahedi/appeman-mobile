import * as SecureStore from 'expo-secure-store';

const BASE = (
  process.env.EXPO_PUBLIC_API_URL ||
  'https://aghayekhalagh.com/api/v1/mobile/'
).replace(/\/+$/, '') + '/';

type Session = {
  access_token: string;
  refresh_token: string;
};

const KEY = 'ak_session_v1';
let session: Session | null = null;
let refreshing: Promise<boolean> | null = null;

export async function restoreSession() {
  const raw = await SecureStore.getItemAsync(KEY);
  session = raw ? JSON.parse(raw) : null;
  return !!session;
}

export async function saveSession(data: Session) {
  const next = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
  };
  await SecureStore.setItemAsync(KEY, JSON.stringify(next));
  session = next;
}

export async function clearSession() {
  session = null;
  await SecureStore.deleteItemAsync(KEY);
}

async function refresh() {
  if (!session) return false;

  if (!refreshing) {
    refreshing = (async () => {
      const previous = session;
      if (!previous) return false;

      const response = await fetch(BASE + 'auth/refresh/', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          refresh_token: previous.refresh_token,
        }),
      });

      if (session !== previous) return false;

      if (!response.ok) {
        if (response.status === 401) await clearSession();
        return false;
      }

      await saveSession(await response.json());
      return true;
    })().finally(() => { refreshing = null; });
  }

  return refreshing;
}

export async function api(
  path: string,
  method = 'GET',
  body?: unknown,
  extraHeaders: Record<string, string> = {},
  retry = true,
): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(BASE + path, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(session ? {
          Authorization: `Bearer ${session.access_token}`
        } : {}),
        ...extraHeaders,
      },
      ...(body !== undefined ? {
        body: JSON.stringify(body)
      } : {}),
    });

    if (
      response.status === 401 &&
      session && retry &&
      !path.startsWith('auth/')
    ) {
      if (await refresh()) {
        return api(path, method, body, extraHeaders, false);
      }
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error || data.detail ||
        `خطا در ارتباط با سرور (${response.status})`
      );
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}
