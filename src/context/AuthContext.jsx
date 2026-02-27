// context/AuthContext.jsx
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
  const [loading, setLoading] = useState(true); // Start with loading true
  const [error, setError] = useState(null);

  // Initialize auth on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = storage.getToken();
        const storedUser = storage.getUser();

        if (!token || !storedUser) {
          console.log("No token or user found");
          setLoading(false);
          return;
        }

        // Verify token with backend
        try {
          const response = await axios.get("/auth/me");
          console.log("Auth verification response:", response.data);

          const userData = response.data.user || response.data;
          setUser(userData);

          // Update stored user in case anything changed
          storage.setUser(userData);
        } catch (err) {
          console.error("Token verification failed:", err);
          // Token invalid - clear storage
          storage.clear();
          setUser(null);
        }
      } catch (err) {
        console.error("Error loading user:", err);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []); // Empty dependency array = run once on mount

  const login = async (email, password) => {
    setError(null);
    setLoading(true);

    try {
      console.log("Attempting login with:", email);
      const response = await axios.post("/auth/login", { email, password });

      const { token, user } = response.data;

      // Store in localStorage
      storage.setToken(token);
      storage.setUser(user);

      // Set in state
      setUser(user);

      return { success: true };
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage =
        err.formattedMessage || err.response?.data?.error || "Login failed";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log("Logging out");
    storage.clear();
    setUser(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isOwner: user?.role === "owner",
    isUser: user?.role === "user",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
