"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { axiosAuth, setAccessToken } from "../../../_services/axios";
import { fetchMe } from "../../../_services/auth";
import { AuthUser, UserRole } from "../../../_dto/user";

interface AuthContextValue {
  isLoading: boolean;
  token: string | null;
  user: AuthUser | null;
  role: UserRole | null;
  isAdmin: boolean;
  isOwner: boolean;
  isAuthenticated: boolean;
  setToken: (t: string | null) => void;
  setUser: (u: AuthUser | null) => void;
  refresh: () => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue>({
  isLoading: true,
  token: null,
  user: null,
  role: null,
  isAdmin: false,
  isOwner: false,
  isAuthenticated: false,
  setToken: () => {},
  setUser: () => {},
  refresh: async () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setToken = useCallback((t: string | null) => {
    setTokenState(t);
    setAccessToken(t);
  }, []);

  const setUser = useCallback((u: AuthUser | null) => {
    setUserState(u);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const { data } = await axiosAuth.post(
        "/user/refresh",
        {},
        { withCredentials: true },
      );
      const access = data?.accessToken as string | undefined;
      if (!access) throw new Error("no token");
      setToken(access);
      const me = await fetchMe();
      setUser({
        id: me.user._id,
        email: me.user.email,
        name: me.user.name,
        type: me.user.type,
        emailVerified: me.user.emailVerified,
      });
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [setToken, setUser]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, [setToken, setUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      token,
      user,
      role: user?.type ?? null,
      isAdmin: user?.type === "admin",
      isOwner: user?.type === "owner" || user?.type === "admin",
      isAuthenticated: !!token,
      setToken,
      setUser,
      refresh,
      logout,
    }),
    [isLoading, token, user, setToken, setUser, refresh, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
