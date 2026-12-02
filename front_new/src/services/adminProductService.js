import { API_ENDPOINTS } from '../config/api';
import api from './api';
import { API_BASE_URL } from '../config/api';

/**
 * Admin Product Service
 * Handles all admin product-related API calls
 */

/**
 * Get all products (admin view)
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Maximum number of products
 * @param {number} params.skip - Number of products to skip
 * @returns {Promise<Object>} Products response with items array
 */
export const getAdminProducts = async (params = {}) => {
  try {
    const { limit = 50, skip = 0 } = params;
    const queryParams = new URLSearchParams({
      limit: limit.toString(),
      skip: skip.toString(),
    });
    const response = await api.get(`${API_ENDPOINTS.ADMIN.PRODUCTS.LIST}?${queryParams}`);
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch products');
  }
};

/**
 * Get single product by ID (admin view)
 * @param {string} productId - Product ID
 * @returns {Promise<Object>} Product object
 */
export const getAdminProductById = async (productId) => {
  try {
    const response = await api.get(API_ENDPOINTS.ADMIN.PRODUCTS.DETAIL(productId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to fetch product');
  }
};

/**
 * Create a new product
 * @param {Object} productData - Product data
 * @param {Array<File>} imageFiles - Optional image files to upload
 * @returns {Promise<Object>} Created product
 */
export const createAdminProduct = async (productData, imageFiles = []) => {
  try {
    // If images are provided, use FormData
    if (imageFiles && imageFiles.length > 0) {
      const formData = new FormData();
      
      // Add text fields
      Object.keys(productData).forEach(key => {
        if (key !== 'images' && productData[key] !== undefined && productData[key] !== null) {
          if (typeof productData[key] === 'object') {
            formData.append(key, JSON.stringify(productData[key]));
          } else {
            formData.append(key, productData[key].toString());
          }
        }
      });

      // Add image files
      imageFiles.forEach((file, index) => {
        formData.append('images', file);
      });

      // Make multipart/form-data request
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ADMIN.PRODUCTS.CREATE}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create product');
      }

      return await response.json();
    } else {
      // Use JSON format
      const response = await api.post(API_ENDPOINTS.ADMIN.PRODUCTS.CREATE, productData);
      return response;
    }
  } catch (error) {
    throw new Error(error.message || 'Failed to create product');
  }
};

/**
 * Update a product
 * @param {string} productId - Product ID
 * @param {Object} productData - Updated product data
 * @param {Array<File>} imageFiles - Optional new image files
 * @returns {Promise<Object>} Updated product
 */
export const updateAdminProduct = async (productId, productData, imageFiles = []) => {
  try {
    // If images are provided, use FormData
    if (imageFiles && imageFiles.length > 0) {
      const formData = new FormData();
      
      // Add text fields
      Object.keys(productData).forEach(key => {
        if (key !== 'images' && productData[key] !== undefined && productData[key] !== null) {
          if (typeof productData[key] === 'object') {
            formData.append(key, JSON.stringify(productData[key]));
          } else {
            formData.append(key, productData[key].toString());
          }
        }
      });

      // Add image files
      imageFiles.forEach((file) => {
        formData.append('images', file);
      });

      // Make multipart/form-data request
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ADMIN.PRODUCTS.UPDATE(productId)}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update product');
      }

      return await response.json();
    } else {
      // Use JSON format
      const response = await api.put(API_ENDPOINTS.ADMIN.PRODUCTS.UPDATE(productId), productData);
      return response;
    }
  } catch (error) {
    throw new Error(error.message || 'Failed to update product');
  }
};

/**
 * Delete a product
 * @param {string} productId - Product ID
 * @returns {Promise<Object>} Delete confirmation
 */
export const deleteAdminProduct = async (productId) => {
  try {
    const response = await api.delete(API_ENDPOINTS.ADMIN.PRODUCTS.DELETE(productId));
    return response;
  } catch (error) {
    throw new Error(error.message || 'Failed to delete product');
  }
};

