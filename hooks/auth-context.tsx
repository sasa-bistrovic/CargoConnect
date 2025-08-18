import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  verified_email?: boolean;
  locale?: string;
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userData: User) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AUTH_STORAGE_KEY = '@google_auth_user';

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from storage on mount
  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        // Check if token is still valid (you might want to add expiry check)
        setUser(userData);
      }
    } catch (error) {
      console.error('Error loading stored user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (userData: User) => {
    try {
      setUser(userData);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      console.log('User logged in successfully:', userData.email);
    } catch (error) {
      console.error('Error storing user data:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Error removing user data:', error);
    }
  };

  const refreshToken = async () => {
    if (!user?.refreshToken) {
      console.log('No refresh token available');
      return;
    }

    try {
      // Implement token refresh logic here
      // This would typically involve calling Google's token endpoint
      // with the refresh token to get a new access token
      console.log('Token refresh not implemented yet');
    } catch (error) {
      console.error('Error refreshing token:', error);
      // If refresh fails, log the user out
      await logout();
    }
  };

  return {
    user,
    isLoading,
    login,
    logout,
    refreshToken,
  };
});