import api from './api';

/**
 * Cart Service - Handles all cart-related API calls
 */

/**
 * Get user's cart
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Cart object
 */
export const getCart = async (userId) => {
  return api.get(`/api/user/cart/view?user_id=${userId}`);
};

/**
 * Add product to cart
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {number} quantity - Quantity to add (default: 1)
 * @returns {Promise<Object>} Updated cart object
 */
export const addToCart = async (userId, productId, quantity = 1) => {
  return api.post('/api/user/cart/add', {
    user_id: userId,
    product_id: productId,
    qty: quantity,
  });
};

/**
 * Update cart item quantity
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {number} quantity - New quantity
 * @returns {Promise<Object>} Updated cart object
 */
export const updateCartItem = async (userId, productId, quantity) => {
  return api.put('/api/user/cart/update', {
    user_id: userId,
    product_id: productId,
    qty: quantity,
  });
};

/**
 * Remove item from cart
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @returns {Promise<Object>} Updated cart object
 */
export const removeFromCart = async (userId, productId) => {
  return api.delete('/api/user/cart/remove', {
    user_id: userId,
    product_id: productId,
  });
};

