import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUserFromStorage, saveUserToStorage, removeUserFromStorage } from '../utils/localStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialize user from localStorage on mount
  const [user, setUser] = useState(() => {
    const storedUser = getUserFromStorage();
    return storedUser;
  });

  // Save to localStorage whenever user changes
  useEffect(() => {
    if (user) {
      saveUserToStorage(user);
    } else {
      removeUserFromStorage();
    }
  }, [user]);

  /**
   * Login user and save to state and localStorage
   * @param {Object} userData - User object from API response
   */
  const login = (userData) => {
    // Ensure we don't store password fields
    const { pass, hashed_password, password, ...safeUserData } = userData;
    setUser(safeUserData);
    saveUserToStorage(safeUserData);
    // Trigger cart refresh
    window.dispatchEvent(new Event('user-login'));
  };

  /**
   * Logout user and clear from state and localStorage
   */
  const logout = () => {
    setUser(null);
    removeUserFromStorage();
    // Trigger cart clear
    window.dispatchEvent(new Event('user-logout'));
  };

  /**
   * Check if user is authenticated
   * @returns {boolean}
   */
  const isAuthenticated = () => {
    return user !== null && user._id !== undefined;
  };

  /**
   * Update user data in state and localStorage
   * @param {Object} userData - Updated user object from API response
   */
  const updateUser = (userData) => {
    // Ensure we don't store password fields
    const { pass, hashed_password, password, ...safeUserData } = userData;
    setUser(safeUserData);
    saveUserToStorage(safeUserData);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, updateUser }}>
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

