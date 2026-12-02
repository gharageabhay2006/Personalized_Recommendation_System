import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAdminFromStorage, saveAdminToStorage, removeAdminFromStorage } from '../utils/adminLocalStorage';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  // Initialize admin from localStorage on mount
  const [admin, setAdmin] = useState(() => {
    const storedAdmin = getAdminFromStorage();
    return storedAdmin;
  });

  // Save to localStorage whenever admin changes
  useEffect(() => {
    if (admin) {
      saveAdminToStorage(admin);
    } else {
      removeAdminFromStorage();
    }
  }, [admin]);

  /**
   * Login admin and save to state and localStorage
   * @param {Object} adminData - Admin object from API response
   */
  const login = (adminData) => {
    // Ensure we don't store password fields
    const { password, ...safeAdminData } = adminData;
    setAdmin(safeAdminData);
    saveAdminToStorage(safeAdminData);
  };

  /**
   * Logout admin and clear from state and localStorage
   */
  const logout = () => {
    setAdmin(null);
    removeAdminFromStorage();
  };

  /**
   * Check if admin is authenticated
   * @returns {boolean}
   */
  const isAuthenticated = () => {
    return admin !== null && (admin.username !== undefined || admin.user !== undefined);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout, isAuthenticated }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
};

