import { createContext, useContext, useEffect, useState } from "react";
import {
  apiFetch,
  clearAuthTokens,
  getAccessToken,
  getStoredUsername,
  saveAuthTokens,
} from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getAccessToken()));
  const [username, setUsername] = useState(() => getStoredUsername());
  const [sessionMessage, setSessionMessage] = useState("");

  useEffect(() => {
    const handleExpired = () => {
      setIsAuthenticated(false);
      setUsername("");
      setSessionMessage("Sesi login telah berakhir. Silakan masuk kembali.");
    };
    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  async function login(inputUsername, password) {
    const data = await apiFetch("/api/auth/token/", {
      method: "POST",
      body: { username: inputUsername, password },
    });
    saveAuthTokens({
      access: data.access,
      refresh: data.refresh,
      username: inputUsername,
    });
    setIsAuthenticated(true);
    setUsername(inputUsername);
    setSessionMessage("");
    return data;
  }

  function logout() {
    clearAuthTokens();
    setIsAuthenticated(false);
    setUsername("");
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        username,
        sessionMessage,
        setSessionMessage,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  return ctx;
}