import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  userId: string;
  userName: string;
  mobile: string;
  latitude: string;
  longitude: string;
  pincode: string;
  address: string;
  area: string;
  isAdmin: boolean;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  setUser: () => {},
  setToken: () => {},
  logout: () => {},
});

const USER_KEY = 'auth_user';
const TOKEN_KEY = 'auth_token';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    // Load user and token from storage on mount
    const loadAuth = async () => {
      try {
        const userStr = await AsyncStorage.getItem(USER_KEY);
        const tokenStr = await AsyncStorage.getItem(TOKEN_KEY);
        if (userStr) setUserState(JSON.parse(userStr));
        if (tokenStr) setTokenState(tokenStr);
      } catch (e) {
        // ignore
      }
    };
    loadAuth();
  }, []);

  const setUser = (user: User | null) => {
    setUserState(user);
    if (user) AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    else AsyncStorage.removeItem(USER_KEY);
  };

  const setToken = (token: string | null) => {
    setTokenState(token);
    if (token) AsyncStorage.setItem(TOKEN_KEY, token);
    else AsyncStorage.removeItem(TOKEN_KEY);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, setUser, setToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}; 