import api from './api';
import { getProductById } from './productService';

/**
 * Recommendation Service - Handles all recommendation-related API calls
 */

/**
 * Track user interaction with a product
 * @param {string} userId - User ID (empty string for anonymous)
 * @param {string} productId - Product ID
 * @param {string} event - Event type: 'view', 'click', 'add_to_cart', 'purchase'
 * @returns {Promise<boolean>} - True if tracking succeeded
 */
export const trackInteraction = async (userId = '', productId = '', event = 'click') => {
  try {
    if (!productId) {
      // Silently return if no product ID
      return false;
    }

    const response = await api.post('/api/user/recommend/track', {
      user_id: userId || '',
      product_id: productId || '',
      event: event,
    });

    return response.tracked === true;
  } catch (error) {
    // Silently fail - tracking should not break the UI
    console.error('Tracking interaction failed:', error);
    return false;
  }
};

/**
 * Get personalized recommendations for a user
 * @param {string} userId - User ID (required for personalized recommendations)
 * @param {number} limit - Number of recommendations (1-50, default: 10)
 * @param {boolean} allowFallback - Whether to fallback to popular if personalized fails (default: false)
 * @returns {Promise<Array>} - Array of recommendation objects with product_id, score, type
 */
export const getPersonalizedRecommendations = async (userId, limit = 10, allowFallback = false) => {
  try {
    if (!userId) {
      // No user ID - return empty array or popular based on allowFallback
      if (allowFallback) {
        return await getPopularRecommendations(limit);
      }
      return [];
    }

    const queryParams = new URLSearchParams();
    queryParams.append('user_id', userId);
    queryParams.append('limit', Math.min(Math.max(1, limit), 50).toString());
    queryParams.append('type', 'personalized');

    const response = await api.get(`/api/user/recommend/suggest?${queryParams.toString()}`);

    // Check if we got personalized recommendations
    if (response.type === 'personalized' && response.recommendations && response.recommendations.length > 0) {
      console.log(`✅ Personalized recommendations found: ${response.recommendations.length} items`);
      return response.recommendations;
    }
    
    // If no personalized recommendations and fallback allowed, try popular
    if (allowFallback) {
      console.log('⚠️ No personalized recommendations, falling back to popular');
      return await getPopularRecommendations(limit);
    }
    
    // No personalized recommendations and fallback not allowed
    console.log('⚠️ No personalized recommendations available');
    return [];
  } catch (error) {
    console.error('❌ Failed to get personalized recommendations:', error);
    
    // If error and fallback allowed, try popular
    if (allowFallback) {
      console.log('🔄 Attempting fallback to popular recommendations');
      try {
        return await getPopularRecommendations(limit);
      } catch (fallbackError) {
        console.error('❌ Fallback to popular also failed:', fallbackError);
      }
    }
    
    return [];
  }
};

/**
 * Get popular recommendations (non-personalized)
 * @param {number} limit - Number of recommendations (1-50, default: 10)
 * @returns {Promise<Array>} - Array of recommendation objects
 */
export const getPopularRecommendations = async (limit = 10) => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('limit', Math.min(Math.max(1, limit), 50).toString());
    queryParams.append('type', 'popular');

    const response = await api.get(`/api/user/recommend/suggest?${queryParams.toString()}`);

    return response.recommendations || [];
  } catch (error) {
    console.error('Failed to get popular recommendations:', error);
    return [];
  }
};

/**
 * Get recommendations with full product details
 * Prioritizes personalized recommendations, falls back to popular if needed
 * @param {string} userId - User ID (optional, for personalized recommendations)
 * @param {number} limit - Number of recommendations
 * @param {boolean} allowPopularFallback - Whether to fallback to popular if personalized fails (default: true)
 * @returns {Promise<Array>} - Array of product objects with recommendation metadata
 */
export const getRecommendationsWithDetails = async (userId = '', limit = 10, allowPopularFallback = true) => {
  try {
    let recommendations = [];
    let recommendationType = 'none';

    // Try to get personalized recommendations if user is logged in
    if (userId) {
      console.log(`🔍 Fetching personalized recommendations for user: ${userId}`);
      
      // First, directly call the API to check the response type
      try {
        const queryParams = new URLSearchParams();
        queryParams.append('user_id', userId);
        queryParams.append('limit', Math.min(Math.max(1, limit), 50).toString());
        queryParams.append('type', 'personalized');
        
        const response = await api.get(`/api/user/recommend/suggest?${queryParams.toString()}`);
        
        // Check if we got personalized recommendations with proper type
        if (response.type === 'personalized' && response.recommendations && response.recommendations.length > 0) {
          recommendations = response.recommendations;
          recommendationType = 'personalized';
          console.log(`✅ Got ${recommendations.length} personalized recommendations (type confirmed: ${response.type})`);
        } else {
          // Response type is not 'personalized' or empty - fallback to popular if allowed
          if (allowPopularFallback) {
            console.log(`⚠️ API returned type: ${response.type || 'unknown'}, falling back to popular recommendations`);
            recommendations = await getPopularRecommendations(limit);
            recommendationType = 'popular';
          } else {
            recommendations = response.recommendations || [];
            recommendationType = response.type || 'none';
            console.log(`⚠️ No personalized recommendations, type: ${response.type || 'none'}`);
          }
        }
      } catch (apiError) {
        console.error('❌ Error fetching personalized recommendations:', apiError);
        // If error and fallback allowed, try popular
        if (allowPopularFallback) {
          console.log('🔄 API error, falling back to popular recommendations');
          recommendations = await getPopularRecommendations(limit);
          recommendationType = 'popular';
        }
      }
    } else if (allowPopularFallback) {
      // No user ID - get popular recommendations
      console.log('👤 No user ID, fetching popular recommendations');
      recommendations = await getPopularRecommendations(limit);
      recommendationType = 'popular';
    }

    if (recommendations.length === 0) {
      console.log('⚠️ No recommendations available');
      return [];
    }

    console.log(`📦 Fetching product details for ${recommendations.length} recommendations...`);

    // Fetch full product details for each recommendation
    const productsWithDetails = await Promise.all(
      recommendations.map(async (rec, index) => {
        try {
          // Handle both product_id and _id field names
          const productId = rec.product_id || rec._id;
          if (!productId) {
            console.warn(`⚠️ Recommendation ${index} missing product ID:`, rec);
            return null;
          }

          const product = await getProductById(productId);
          if (!product) {
            console.warn(`⚠️ Product ${productId} not found`);
            return null;
          }

          return {
            ...product,
            recommendationScore: rec.score || rec.count || 0,
            recommendationType: recommendationType || rec.type || 'personalized',
            isRecommended: true,
          };
        } catch (error) {
          console.error(`❌ Failed to fetch product ${rec.product_id || rec._id}:`, error);
          return null;
        }
      })
    );

    // Filter out failed fetches
    const validProducts = productsWithDetails.filter((product) => product !== null);
    console.log(`✅ Successfully loaded ${validProducts.length} products with recommendations`);
    return validProducts;
  } catch (error) {
    console.error('❌ Failed to get recommendations with details:', error);
    return [];
  }
};

