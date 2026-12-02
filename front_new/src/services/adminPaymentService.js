import { API_ENDPOINTS } from '../config/api';
import api from './api';

/**
 * Admin Payment Service
 * Handles all admin payment-related API calls
 */

/**
 * Get all payments
 * @returns {Promise<Object>} Payments response with items array
 */
export const getAdminPayments = async () => {
  try {
    const response = await api.get(API_ENDPOINTS.ADMIN.PAYMENTS.LIST);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch payments');
  }
};

