import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Admin Message Service
 * Handles all admin message-related API calls
 */

/**
 * Get all messages (WhatsApp notifications)
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Maximum number of messages
 * @param {number} params.skip - Number of messages to skip
 * @returns {Promise<Object>} Messages response with items array
 */
export const getAdminMessages = async (params = {}) => {
  try {
    const { limit = 50, skip = 0 } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
      skip: skip.toString(),
    });
    const response = await api.get(`${API_ENDPOINTS.ADMIN.MESSAGES.LIST}?${queryParams}`);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch messages');
  }
};

