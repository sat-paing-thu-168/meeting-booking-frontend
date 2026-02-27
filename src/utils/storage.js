// utils/storage.js
const TOKEN_KEY = "token";
const USER_KEY = "user";

export const storage = {
  // Token
  setToken: (token) => {
    localStorage.setItem(TOKEN_KEY, token);
  },
  getToken: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token;
  },
  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
  },

  // User
  setUser: (user) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  getUser: () => {
    const userStr = localStorage.getItem(USER_KEY);

    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (err) {
      return null;
    }
  },
  removeUser: () => {
    localStorage.removeItem(USER_KEY);
  },

  // Clear all
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};
