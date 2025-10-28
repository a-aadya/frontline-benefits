import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

// Backend API URL - construct from current location
const getApiUrl = () => {
  if (typeof window !== 'undefined' && window.location) {
    const { protocol, hostname } = window.location;
    // Replit uses the same domain but different port
    const url = `${protocol}//${hostname}:3001`;
    console.log('🔗 API URL:', url);
    return url;
  }
  return 'http://localhost:3001';
};

const API_URL = getApiUrl();
console.log('✅ AuthContext initialized with API URL:', API_URL);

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
          // Include the token in the user object
          setCurrentUser({ ...data.user, token });
          console.log('✅ User authenticated with token');
        } else {
          // Token invalid, clear it
          await AsyncStorage.removeItem('authToken');
          console.log('❌ Invalid token, cleared');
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
      // Include the token in the user object
      setCurrentUser({ ...user, token });
      console.log('✅ User logged in with token');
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
