import api from './api';

/**
 * Product Service - Handles all product-related API calls
 */

/**
 * Get all products with optional filtering
 * @param {Object} params - Query parameters
 * @param {string} params.category - Filter by category
 * @param {string} params.status - Filter by status (default: "active")
 * @param {string} params.q - Search query
 * @param {number} params.limit - Number of products to return (default: 50)
 * @param {number} params.skip - Number of products to skip (default: 0)
 * @returns {Promise<Object>} Response with items array
 */
export const getProducts = async (params = {}) => {
  const queryParams = new URLSearchParams();
  
  if (params.category) queryParams.append('category', params.category);
  if (params.status) queryParams.append('status', params.status);
  else queryParams.append('status', 'active'); // Default to active
  if (params.q) queryParams.append('q', params.q);
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.skip) queryParams.append('skip', params.skip.toString());

  const queryString = queryParams.toString();
  const endpoint = `/api/user/products/${queryString ? `?${queryString}` : ''}`;
  
  return api.get(endpoint);
};

/**
 * Get single product details by ID
 * @param {string} productId - Product ID
 * @returns {Promise<Object>} Product object
 */
export const getProductById = async (productId) => {
  return api.get(`/api/user/products/${productId}`);
};

/**
 * Build full image URL from relative path
 * @param {string} imagePath - Relative image path from API
 * @param {string} baseUrl - API base URL
 * @returns {string} Full image URL
 */
export const getImageUrl = (imagePath, baseUrl) => {
  if (!imagePath) return null;
  
  // If already absolute URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Build full URL from base URL
  const base = baseUrl || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  
  // Remove trailing slash from base if present
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  
  // Ensure image path starts with /
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  
  return `${cleanBase}${cleanPath}`;
};

/**
 * Get primary image URL for a product
 * @param {Object} product - Product object with images array
 * @param {string} baseUrl - API base URL
 * @returns {string|null} Primary image URL or null
 */
export const getPrimaryImage = (product, baseUrl) => {
  if (!product || !product.images || product.images.length === 0) {
    return null;
  }
  
  // Find primary image
  const primaryImage = product.images.find(img => img.is_primary);
  const firstImage = product.images[0];
  const imageToUse = primaryImage || firstImage;
  
  return getImageUrl(imageToUse.url, baseUrl);
};

