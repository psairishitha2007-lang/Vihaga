import { create } from "zustand";

type User = { id: string; email: string; firstName: string; lastName: string; role: "CUSTOMER" | "ADMIN" | "SUPPORT" };
type SessionState = {
  accessToken: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  clearSession: () => void;
};

export const useSession = create<SessionState>((set) => ({
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => set({ accessToken, user }),
  clearSession: () => set({ accessToken: null, user: null }),
}));
