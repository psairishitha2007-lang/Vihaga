import { useMobileSession } from "./session";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";
export const colors = {
  background: "#050816",
  panel: "#0B1020",
  gold: "#D4AF37",
  text: "#FFFFFF",
  muted: "#9AA5BB",
  border: "rgba(255,255,255,0.12)",
};

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const send = () => {
    const token = useMobileSession.getState().accessToken;
    return fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "X-Client-Type": "mobile",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
  };
  let response = await send();
  if (response.status === 401 && !path.startsWith("/auth/")) {
    const refreshToken = useMobileSession.getState().refreshToken;
    if (refreshToken) {
      const refresh = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Client-Type": "mobile" },
        body: JSON.stringify({ refreshToken }),
      });
      if (refresh.ok) {
        const result = await refresh.json() as { session: { accessToken: string; refreshToken: string }; user: NonNullable<ReturnType<typeof useMobileSession.getState>["user"]> };
        useMobileSession.getState().setSession(result.session.accessToken, result.session.refreshToken, result.user);
        response = await send();
      } else {
        useMobileSession.getState().clearSession();
      }
    }
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
