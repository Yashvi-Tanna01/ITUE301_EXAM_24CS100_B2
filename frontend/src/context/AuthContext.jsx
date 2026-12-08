import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Provide authentication state (user, token, role) and login/logout helpers
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // Save user, token, and role after login
  function login(data) {
    setUser(data.user);
    setToken(data.token);
    setRole(data.user.role);
  }

  // Clear authentication state on logout
  function logout() {
    setUser(null);
    setToken(null);
    setRole(null);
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
