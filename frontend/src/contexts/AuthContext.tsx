import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginPayload, RegisterPayload, AuthResponse } from '../types/auth';
import { saveToken, getToken, removeToken, saveUser, getUser, removeUser } from '../utils/storage';
import { authService } from '../api/services/authService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const storedToken = await getToken();
      if (storedToken) {
        setToken(storedToken);
        const storedUser = await getUser<User>();
        if (storedUser) {
          setUser(storedUser);
        }
        try {
          const response = await authService.getMe();
          setUser(response.data.data);
          await saveUser(response.data.data);
        } catch {
          await handleLogout();
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (payload: LoginPayload): Promise<AuthResponse> => {
    const response = await authService.login(payload);
    const { user: userData, token: authToken } = response.data.data;
    setUser(userData);
    setToken(authToken);
    await saveToken(authToken);
    await saveUser(userData);
    return response.data;
  };

  const register = async (payload: RegisterPayload): Promise<AuthResponse> => {
    const response = await authService.register(payload);
    const { user: userData, token: authToken } = response.data.data;
    setUser(userData);
    setToken(authToken);
    await saveToken(authToken);
    await saveUser(userData);
    return response.data;
  };

  const handleLogout = async () => {
    setUser(null);
    setToken(null);
    await removeToken();
    await removeUser();
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      await handleLogout();
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    saveUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
