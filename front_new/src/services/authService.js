import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.name - User's full name
 * @param {string} userData.email - User's email address
 * @param {string} userData.pass - User's password
 * @param {string} userData.address - User's delivery address
 * @param {string} userData.mob - User's mobile number
 * @param {string} userData.gender - User's gender (male/female/other)
 * @returns {Promise<Object>} Created user object (without password)
 */
export const registerUser = async (userData) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, {
      name: userData.name,
      email: userData.email,
      pass: userData.pass,
      address: userData.address,
      mob: userData.mob,
      gender: userData.gender,
    });

    // Response contains user object with _id, name, email, address, mob, gender, created_at, updated_at
    // Password fields are never returned
    return response;
  } catch (error) {
    // Re-throw with context
    throw new Error(error.message || 'Registration failed. Please try again.');
  }
};

/**
 * Login with email and password
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.email - User's email address
 * @param {string} credentials.pass - User's password
 * @returns {Promise<Object>} User object (without password)
 */
export const loginUser = async (credentials) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
      email: credentials.email,
      pass: credentials.pass,
    });

    // Response contains user object with _id, name, email, address, mob, gender, created_at, updated_at
    // Password fields are never returned
    return response;
  } catch (error) {
    // Re-throw with context
    throw new Error(error.message || 'Login failed. Please check your credentials.');
  }
};

/**
 * Update user profile
 * @param {Object} userData - User update data (partial updates allowed)
 * @param {string} userData.user_id - User's ID (required)
 * @param {string} [userData.name] - User's full name
 * @param {string} [userData.email] - User's email address
 * @param {string} [userData.pass] - User's password
 * @param {string} [userData.address] - User's delivery address
 * @param {string} [userData.mob] - User's mobile number
 * @param {string} [userData.gender] - User's gender (male/female/other)
 * @returns {Promise<Object>} Updated user object (without password)
 */
export const updateProfile = async (userData) => {
  try {
    const response = await api.put(API_ENDPOINTS.AUTH.UPDATE, userData);

    // Response contains updated user object with _id, name, email, address, mob, gender, created_at, updated_at
    // Password fields are never returned
    return response;
  } catch (error) {
    // Re-throw with context
    throw new Error(error.message || 'Profile update failed. Please try again.');
  }
};

