import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('lf_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { user: me } = await authService.getMe();
      setUser(me);
    } catch (_err) {
      localStorage.removeItem('lf_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { token, user: loggedUser } = await authService.login(credentials);
    localStorage.setItem('lf_token', token);
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async (payload) => {
    const { token, user: createdUser } = await authService.register(payload);
    localStorage.setItem('lf_token', token);
    setUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    localStorage.removeItem('lf_token');
    setUser(null);
  };

  const toggleBookmark = async (itemId) => {
    const { bookmarked, bookmarks } = await authService.toggleBookmark(itemId);
    setUser((prev) => (prev ? { ...prev, bookmarks } : prev));
    return bookmarked;
  };

  const isBookmarked = (itemId) => {
    if (!user?.bookmarks) return false;
    return user.bookmarks.some((id) => String(id?._id || id) === String(itemId));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser: loadUser,
        toggleBookmark,
        isBookmarked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
