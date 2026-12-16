import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

/**
 * Shared authentication context backed by Express JWT & MongoDB.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    authService.verifyCurrentSession().then((verifiedUser) => {
      if (active) {
        setUser(verifiedUser);
        setAuthReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const result = await authService.login(credentials);
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  };

  const loginAsDemoRole = async (role) => {
    const result = await authService.loginByDemoRole(role);
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  };

  const register = async (formData) => {
    const result = await authService.register(formData);
    if (result.ok) {
      setUser(result.user);
    }
    return result;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAuthenticated: Boolean(user),
        login,
        loginAsDemoRole,
        register,
        logout,
        getDashboardPath: authService.getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
