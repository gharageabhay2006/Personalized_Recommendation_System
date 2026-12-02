import api from './api';

/**
 * Order Service - Handles all order-related API calls
 */

/**
 * Create order from cart
 * @param {string} userId - User ID
 * @param {string} paymentType - Payment type (COD, ONLINE, WHATSAPP)
 * @returns {Promise<Object>} Created order object
 */
export const createOrder = async (userId, paymentType = 'COD') => {
  return api.post('/api/user/order/create', {
    user_id: userId,
    payment_type: paymentType,
  });
};

/**
 * Get order history
 * @param {string} userId - User ID
 * @param {Object} params - Query parameters (limit, skip)
 * @returns {Promise<Object>} Response with items array
 */
export const getOrderHistory = async (userId, params = {}) => {
  const queryParams = new URLSearchParams();
  queryParams.append('user_id', userId);
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.skip) queryParams.append('skip', params.skip.toString());

  return api.get(`/api/user/order/history?${queryParams.toString()}`);
};

/**
 * Get order details
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order object
 */
export const getOrderDetails = async (orderId) => {
  return api.get(`/api/user/order/detail/${orderId}`);
};

