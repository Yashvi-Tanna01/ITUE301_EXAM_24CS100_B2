import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'medislot_auth';

// Read saved auth state from localStorage safely
function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { user: null, token: null, role: null };
    }
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
      token: parsed.token || null,
      role: parsed.role || null
    };
  } catch (err) {
    return { user: null, token: null, role: null };
  }
}

// Provide authentication state (user, token, role) and login/logout helpers
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth().user);
  const [token, setToken] = useState(() => getStoredAuth().token);
  const [role, setRole] = useState(() => getStoredAuth().role);

  // Save user, token, and role in state and localStorage after login
  function login(data) {
    const nextAuth = {
      user: data.user,
      token: data.token,
      role: data.user.role
    };
    setUser(nextAuth.user);
    setToken(nextAuth.token);
    setRole(nextAuth.role);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
  }

  // Clear authentication state and remove from localStorage on logout
  function logout() {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access AuthContext
export function useAuth() {
  return useContext(AuthContext);
}
