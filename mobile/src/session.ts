import { create } from "zustand";

export type MobileUser = { id: string; firstName: string; lastName: string; email: string };
type SessionState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: MobileUser | null;
  setSession: (accessToken: string, refreshToken: string, user: MobileUser) => void;
  clearSession: () => void;
};

export const useMobileSession = create<SessionState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  setSession: (accessToken, refreshToken, user) => set({ accessToken, refreshToken, user }),
  clearSession: () => set({ accessToken: null, refreshToken: null, user: null }),
}));
