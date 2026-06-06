import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("exampath_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("exampath_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem("exampath_token", token);
    else localStorage.removeItem("exampath_token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("exampath_user", JSON.stringify(user));
    else localStorage.removeItem("exampath_user");
  }, [user]);

  const authRequest = async (mode, payload) => {
    const { data } = await api.post(`/auth/${mode}`, payload);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login: (payload) => authRequest("login", payload),
      register: (payload) => authRequest("register", payload),
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
