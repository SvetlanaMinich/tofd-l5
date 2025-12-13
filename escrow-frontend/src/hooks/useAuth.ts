import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';
import { authApi } from '../api/auth.api';

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout, updateUser } = useAuthStore();

  useEffect(() => {
    // Автологин при монтировании, если есть токен
    const storedToken = localStorage.getItem('token');
    if (storedToken && !user) {
      authApi
        .getMe()
        .then((userData) => {
          login(storedToken, userData);
        })
        .catch(() => {
          localStorage.removeItem('token');
          logout();
        });
    }
  }, [user, login, logout]);

  return {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    updateUser,
  };
};

