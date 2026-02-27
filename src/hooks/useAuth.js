import React, { createContext, useState, useContext, useEffect } from "react";
import { storage } from "../utils/storage";
import axios from "../config/axios";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check for existing session on load
    const storedUser = storage.getUser();
    const token = storage.getToken();

    if (storedUser && token) {
      setUser(storedUser);

      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get("/auth/me");

      setUser(response.data);
    } catch (err) {
      storage.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setError(null);
    setLoading(true);

    try {
      const response = await axios.post("/auth/login", { email, password });
      const { token, user } = response.data;

      storage.setToken(token);
      storage.setUser(user);
      setUser(user);

      return { success: true };
    } catch (err) {
      const errorMessage = err.formattedMessage || "Login failed";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const loginAsUser = async (userId) => {
    // For demo purposes - select existing user by ID
    setError(null);
    setLoading(true);

    try {
      // You might need a special endpoint for this
      const response = await axios.post("/auth/login-as", { userId });
      const { token, user } = response.data;

      storage.setToken(token);
      storage.setUser(user);
      setUser(user);

      return { success: true };
    } catch (err) {
      const errorMessage = err.formattedMessage || "Login failed";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    storage.clear();
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    loginAsUser,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isOwner: user?.role === "owner",
    isUser: user?.role === "user",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
