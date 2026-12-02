import api from './api';

/**
 * Payment Service - Handles all payment-related API calls
 */

/**
 * Initiate payment for an order
 * @param {string} userId - User ID
 * @param {string} orderId - Order ID
 * @param {string} method - Payment method ('online' or 'offline')
 * @returns {Promise<Object>} Payment object with client_secret (for online)
 */
export const initiatePayment = async (userId, orderId, method = 'offline') => {
  return api.post('/api/user/payment/initiate', {
    user_id: userId,
    order_id: orderId,
    method: method,
  });
};

/**
 * Confirm payment outcome
 * @param {string} orderId - Order ID
 * @param {string} outcome - Payment outcome ('succeeded', 'failed', or 'canceled')
 * @param {string} providerPaymentIntentId - Stripe PaymentIntent ID (optional)
 * @returns {Promise<Object>} Updated payment object
 */
export const confirmPayment = async (orderId, outcome, providerPaymentIntentId = null) => {
  return api.post('/api/user/payment/confirm', {
    order_id: orderId,
    outcome: outcome,
    provider_payment_intent_id: providerPaymentIntentId,
  });
};

/**
 * Get payment status for an order
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Payment status object
 */
export const getPaymentStatus = async (orderId) => {
  return api.get(`/api/user/payment/status/${orderId}`);
};

