// LocalStorage utility functions for admin session management

const ADMIN_AUTH_KEY = 'auth:admin';

/**
 * Save admin data to localStorage
 * @param {Object} adminData - Admin object to save
 */
export const saveAdminToStorage = (adminData) => {
  try {
    // Never store password fields
    const { password, ...safeAdminData } = adminData;
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(safeAdminData));
  } catch (error) {
    console.error('Error saving admin to localStorage:', error);
  }
};

/**
 * Get admin data from localStorage
 * @returns {Object|null} Admin object or null if not found
 */
export const getAdminFromStorage = () => {
  try {
    const adminData = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!adminData) return null;
    return JSON.parse(adminData);
  } catch (error) {
    console.error('Error reading admin from localStorage:', error);
    return null;
  }
};

/**
 * Remove admin data from localStorage
 */
export const removeAdminFromStorage = () => {
  try {
    localStorage.removeItem(ADMIN_AUTH_KEY);
  } catch (error) {
    console.error('Error removing admin from localStorage:', error);
  }
};

