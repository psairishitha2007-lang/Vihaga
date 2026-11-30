import { useSession } from "@/store/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
type RefreshedSession = {
  session: { accessToken: string };
  user: { id: string; email: string; firstName: string; lastName: string; role: "CUSTOMER" | "ADMIN" | "SUPPORT" };
};
let refreshTask: Promise<RefreshedSession | null> | null = null;

export function refreshSession(): Promise<RefreshedSession | null> {
  if (!refreshTask) {
    refreshTask = fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" })
      .then(async (response) => response.ok ? await response.json() as RefreshedSession : null)
      .finally(() => { refreshTask = null; });
  }
  return refreshTask;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const send = () => {
    const token = useSession.getState().accessToken;
    return fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
  };
  let response = await send();
  if (response.status === 401 && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession();
    if (refreshed) {
      const { session, user } = refreshed;
      const current = useSession.getState();
      if (user) current.setSession(session.accessToken, user);
      response = await send();
    } else {
      useSession.getState().clearSession();
    }
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
