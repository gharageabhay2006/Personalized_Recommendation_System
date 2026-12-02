import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Admin Authentication Service
 * Handles all admin authentication-related API calls
 */

/**
 * Admin login with username and password
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.username - Admin username
 * @param {string} credentials.password - Admin password
 * @returns {Promise<Object>} Admin object
 */
export const loginAdmin = async (credentials) => {
  try {
    const response = await api.post(API_ENDPOINTS.ADMIN.AUTH.LOGIN, {
      username: credentials.username,
      password: credentials.password,
    });

    // Response contains { message: "Login successful", user: "admin" }
    return response;
  } catch (error) {
    // Re-throw with context
    throw new Error(error.message || 'Login failed. Please check your credentials.');
  }
};

/**
 * Admin logout
 * @returns {Promise<Object>} Logout response
 */
export const logoutAdmin = async () => {
  try {
    const response = await api.post(API_ENDPOINTS.ADMIN.AUTH.LOGOUT);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Logout failed.');
  }
};

/**
 * Admin signup (create new admin account)
 * @param {Object} adminData - Admin registration data
 * @param {string} adminData.username - Admin username
 * @param {string} adminData.password - Admin password
 * @returns {Promise<Object>} Created admin object
 */
export const signupAdmin = async (adminData) => {
  try {
    const response = await api.post(API_ENDPOINTS.ADMIN.AUTH.SIGNUP, {
      username: adminData.username,
      password: adminData.password,
    });
    return response;
  } catch (error) {
    throw new Error(error.message || 'Admin signup failed. Please try again.');
  }
};

