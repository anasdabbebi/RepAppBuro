import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import api from "../api/http.js";

const AuthContext = createContext();

const STORAGE_KEY = "repapp:user";

export function useAuth() {
  return (
    useContext(AuthContext) || {
      user: null,
      login: () => Promise.reject(new Error("Auth provider manquant")),
      logout: () => {},
      loading: false,
    }
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window === "undefined") return null;
    try {
      const cached = window.localStorage.getItem(STORAGE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.warn("Impossible de charger l'utilisateur", error);
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persistUser = useCallback((value) => {
    if (typeof window === "undefined") {
      setUser(value);
      return;
    }
    setUser(value);
    if (value) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    async ({ username, password }) => {
      setLoading(true);
      try {
        const { data } = await api.post("/api/auth/login", {
          username,
          password,
        });

        const payload = data?.user;
        if (!payload) {
          throw new Error("Réponse login invalide");
        }

        const session = {
          id: payload._id || payload.id || payload.username,
          username: payload.username,
          role: payload.role,
          fullName: payload.name || payload.fullName || payload.username,
          name: payload.name,
          email: payload.email,
          token: data?.token || null,
        };

        persistUser(session);
        return session;
      } catch (error) {
        const apiMessage = error?.response?.data?.message;
        throw new Error(apiMessage || "Identifiants invalides");
      } finally {
        setLoading(false);
      }
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  const value = useMemo(() => ({ user, login, logout, loading }), [user, login, logout, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
