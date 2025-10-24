import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

// Get the API URL based on the environment
const getApiUrl = () => {
  // In development, use localhost for the backend API (port 3001)
  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    // If we're in Replit, construct the API URL from the current hostname
    if (hostname.includes('replit')) {
      const replitDomain = hostname.replace('-5000', '-3001');
      return `https://${replitDomain}`;
    }
    // For local development
    return `http://${hostname}:3001`;
  }
  return 'http://localhost:3001';
};

const API_URL = getApiUrl();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        // Verify token with backend
        const response = await fetch(`${API_URL}/api/auth/verify`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentUser(data.user);
        } else {
          // Token invalid, clear it
          await AsyncStorage.removeItem('authToken');
        }
      }
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (user, token) => {
    try {
      await AsyncStorage.setItem('authToken', token);
      setCurrentUser(user);
    } catch (error) {
      console.error('Error saving auth token:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      setCurrentUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        login,
        logout,
        apiUrl: API_URL,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
