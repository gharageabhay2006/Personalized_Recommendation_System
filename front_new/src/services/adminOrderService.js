import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Admin Order Service
 * Handles all admin order-related API calls
 */

/**
 * Get all orders (admin view)
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Maximum number of orders
 * @param {number} params.skip - Number of orders to skip
 * @returns {Promise<Object>} Orders response with items array
 */
export const getAdminOrders = async (params = {}) => {
  try {
    const { limit = 50, skip = 0 } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
      skip: skip.toString(),
    });
    const response = await api.get(`${API_ENDPOINTS.ADMIN.ORDERS.LIST}?${queryParams}`);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch orders');
  }
};

/**
 * Get single order by ID (admin view)
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order object
 */
export const getAdminOrderById = async (orderId) => {
  try {
    const response = await api.get(API_ENDPOINTS.ADMIN.ORDERS.DETAIL(orderId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch order');
  }
};

/**
 * Update order status
 * @param {string} orderId - Order ID
 * @param {string} status - New status ("Accepted" or "Denied")
 * @returns {Promise<Object>} Updated order
 */
export const updateOrderStatus = async (orderId, status) => {
  try {
    const response = await api.put(API_ENDPOINTS.ADMIN.ORDERS.UPDATE_STATUS(orderId), { status });
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to update order status');
  }
};

/**
 * Delete an order
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Delete confirmation
 */
export const deleteAdminOrder = async (orderId) => {
  try {
    const response = await api.delete(API_ENDPOINTS.ADMIN.ORDERS.DELETE(orderId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to delete order');
  }
};

/**
 * Get admin dashboard statistics
 * @returns {Promise<Object>} Statistics object
 */
export const getAdminStats = async () => {
  try {
    const response = await api.get(API_ENDPOINTS.ADMIN.ORDERS.STATS);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch statistics');
  }
};

