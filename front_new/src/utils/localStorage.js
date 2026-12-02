// LocalStorage utility functions for session management

const AUTH_KEY = 'auth:user';

/**
 * Save user data to localStorage
 * @param {Object} userData - User object to save
 */
export const saveUserToStorage = (userData) => {
  try {
    // Never store password fields
    const { pass, hashed_password, password, ...safeUserData } = userData;
    localStorage.setItem(AUTH_KEY, JSON.stringify(safeUserData));
  } catch (error) {
    console.error('Error saving user to localStorage:', error);
  }
};

/**
 * Get user data from localStorage
 * @returns {Object|null} User object or null if not found
 */
export const getUserFromStorage = () => {
  try {
    const userData = localStorage.getItem(AUTH_KEY);
    if (!userData) return null;
    return JSON.parse(userData);
  } catch (error) {
    console.error('Error reading user from localStorage:', error);
    return null;
  }
};

/**
 * Remove user data from localStorage
 */
export const removeUserFromStorage = () => {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch (error) {
    console.error('Error removing user from localStorage:', error);
  }
};

