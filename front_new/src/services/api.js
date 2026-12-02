import { API_BASE_URL } from '../config/api';

/**
 * Generic API request function
 * @param {string} endpoint - API endpoint path
 * @param {Object} options - Request options (method, body, etc.)
 * @returns {Promise} Response data
 */
const apiRequest = async (endpoint, options = {}) => {
  const { method = 'GET', body, headers = {}, ...restOptions } = options;

  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...restOptions,
  };

  // Add body if provided
  if (body && method !== 'GET') {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    // Parse response
    const data = await response.json();

    // Check if response is successful
    if (!response.ok) {
      // Extract error message from response
      const errorMessage = data.message || `HTTP error! status: ${response.status}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to server. Please check your internet connection.');
    }
    throw error;
  }
};

/**
 * API service methods
 */
export const api = {
  /**
   * GET request
   */
  get: (endpoint, options = {}) => {
    return apiRequest(endpoint, { ...options, method: 'GET' });
  },

  /**
   * POST request
   */
  post: (endpoint, body, options = {}) => {
    return apiRequest(endpoint, { ...options, method: 'POST', body });
  },

  /**
   * PUT request
   */
  put: (endpoint, body, options = {}) => {
    return apiRequest(endpoint, { ...options, method: 'PUT', body });
  },

  /**
   * DELETE request
   */
  delete: (endpoint, body, options = {}) => {
    return apiRequest(endpoint, { ...options, method: 'DELETE', body });
  },
};

export default api;

