import { createContext, useContext, useEffect, useState } from "react";
import i18next from "i18next";
import { login as loginRequest } from "./auth-service";
import { accountApi } from "../account/account-api";

const DEFAULT_EXPIRES_IN_SECONDS = 3600;

type AuthUser = {
   email: string;
   accessToken: string;
   roles: string[];
   expiresAt: number;
};

type LoginInput = {
   email: string;
   password: string;
};

type AuthContextType = {
   user: AuthUser | null;
   login: (input: LoginInput) => Promise<void>;
   logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

function readPersistedUser(): AuthUser | null {
   const raw = localStorage.getItem("auth");
   if (!raw) return null;

   try {
      const parsed = JSON.parse(raw) as AuthUser;
      if (parsed.expiresAt > Date.now()) return parsed;
   } catch {
      // corrupt value: treat as logged out
   }
   localStorage.removeItem("auth");
   return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
   const [user, setUser] = useState<AuthUser | null>(readPersistedUser);

   const login = async (input: LoginInput) => {
      const data = await loginRequest(input);

      const authUser: AuthUser = {
         email: data.username,
         accessToken: data.access_token,
         roles: data.roles ?? [],
         expiresAt:
            Date.now() + (data.expires_in ?? DEFAULT_EXPIRES_IN_SECONDS) * 1000,
      };

      setUser(authUser);
      localStorage.setItem("auth", JSON.stringify(authUser));

      try {
         const account = await accountApi.get();
         if (account.preferredLanguage) {
            i18next.changeLanguage(account.preferredLanguage);
         }
      } catch {
         // Profile fetch is best-effort; a failure here must not block login.
      }
   };

   const logout = () => {
      setUser(null);
      localStorage.removeItem("auth");
   };

   useEffect(() => {
      if (!user) return;

      const clearSession = () => {
         setUser(null);
         localStorage.removeItem("auth");
      };

      const remaining = user.expiresAt - Date.now();
      if (remaining <= 0) {
         clearSession();
         return;
      }

      const timer = setTimeout(clearSession, remaining);
      return () => clearTimeout(timer);
   }, [user]);

   return (
      <AuthContext.Provider value={{ user, login, logout }}>
         {children}
      </AuthContext.Provider>
   );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
   const ctx = useContext(AuthContext);
   if (!ctx) throw new Error("useAuth must be used within AuthProvider");
   return ctx;
}
