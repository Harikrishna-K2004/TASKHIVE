"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// -----------------------------
// Types
// -----------------------------
type UserProfile = {
  username?: string;
  email?: string;
  role: string;
};

type AuthContextType = {
  isLoggedIn: boolean;
  user: UserProfile | null;
  role: string | null;
  login: (token: string) => void;
  logout: () => void;
};

// -----------------------------
// JWT decode helper (no lib)
// -----------------------------
function decodeJWT(token: string): any {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch (e) {
    console.error("Invalid JWT:", e);
    return null;
  }
}

// -----------------------------
// Context
// -----------------------------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const router = useRouter();

  const login = (token: string) => {
    localStorage.setItem("jwt", token);

    const decoded = decodeJWT(token);
    if (decoded) {
      const userProfile: UserProfile = {
        username: decoded.username ?? decoded.sub ?? "",
        email: decoded.email ?? "",
        role: decoded.role ?? "",
      };

      setUser(userProfile);
      setRole(decoded.role ?? null);
      setIsLoggedIn(true);
      localStorage.setItem("userProfile", JSON.stringify(userProfile));
    }
  };

  const logout = () => {
    localStorage.removeItem("jwt");
    localStorage.removeItem("userProfile");
    setIsLoggedIn(false);
    setUser(null);
    setRole(null);
    router.push("/");
  };

  // Restore session on reload
  useEffect(() => {
    const token = localStorage.getItem("jwt");
    const savedProfile = localStorage.getItem("userProfile");

    if (token) {
      const decoded = decodeJWT(token);

      if (decoded && decoded.exp * 1000 > Date.now()) {
        // still valid
        setIsLoggedIn(true);
        setRole(decoded.role ?? null);

        if (savedProfile) {
          setUser(JSON.parse(savedProfile));
        } else {
          setUser({
            username: decoded.username ?? decoded.sub ?? "",
            email: decoded.email ?? "",
            role: decoded.role ?? "",
          });
        }
      } else {
        logout(); // expired
      }
    }
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
