// ---------- Mock JWT auth with role-based access ----------
import { createContext, useContext, useEffect, useState } from "react";
import type { Role } from "../lib/types";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  team: string;
}

interface AuthCtx {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string, role?: Role) => Promise<AuthUser>;
  register: (name: string, email: string, password: string, role: Role) => Promise<AuthUser>;
  logout: () => void;
  updateUser: (patch: Partial<AuthUser>) => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "sentinel.auth";

// Encode a fake JWT (base64 payload) — realistic shape, no real crypto.
function fakeJwt(payload: object) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify({ ...payload, iat: Date.now() }));
  return `${header}.${body}.sig_${Math.random().toString(36).slice(2, 12)}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUser(parsed.user);
        setToken(parsed.token);
      } catch { /* ignore */ }
    }
  }, []);

  function persist(u: AuthUser, t: string) {
    setUser(u);
    setToken(t);
    localStorage.setItem(KEY, JSON.stringify({ user: u, token: t }));
  }

  const login: AuthCtx["login"] = async (email, _password, role = "Operator") => {
    await new Promise((r) => setTimeout(r, 500)); // simulate latency
    const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const u: AuthUser = { id: "usr-" + Date.now(), name, email, role, team: "SOC Tier-2" };
    persist(u, fakeJwt({ sub: u.id, role: u.role, email }));
    return u;
  };

  const register: AuthCtx["register"] = async (name, email, _password, role) => {
    await new Promise((r) => setTimeout(r, 600));
    const u: AuthUser = { id: "usr-" + Date.now(), name, email, role, team: "SOC Tier-2" };
    persist(u, fakeJwt({ sub: u.id, role: u.role, email }));
    return u;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(KEY);
  };

  const updateUser: AuthCtx["updateUser"] = (patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      if (token) localStorage.setItem(KEY, JSON.stringify({ user: next, token }));
      return next;
    });
  };

  return (
    <Ctx.Provider value={{ user, token, login, register, logout, updateUser }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used within AuthProvider");
  return c;
}
