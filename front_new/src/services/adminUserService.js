import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Admin User Service
 * Handles all admin user-related API calls
 */

/**
 * Get all users
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Maximum number of users
 * @param {number} params.skip - Number of users to skip
 * @returns {Promise<Object>} Users response with items array
 */
export const getAdminUsers = async (params = {}) => {
  try {
    const { limit = 50, skip = 0 } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
      skip: skip.toString(),
    });
    const response = await api.get(`${API_ENDPOINTS.ADMIN.USERS.LIST}?${queryParams}`);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch users');
  }
};

/**
 * Get single user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User object
 */
export const getAdminUserById = async (userId) => {
  try {
    const response = await api.get(API_ENDPOINTS.ADMIN.USERS.DETAIL(userId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch user');
  }
};

/**
 * Delete a user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Delete confirmation
 */
export const deleteAdminUser = async (userId) => {
  try {
    const response = await api.delete(API_ENDPOINTS.ADMIN.USERS.DELETE(userId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to delete user');
  }
};

