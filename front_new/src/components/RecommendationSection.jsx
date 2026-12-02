import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';
import ProductCard from './ProductCard';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { getRecommendationsWithDetails } from '../services/recommendationService';
import { getProducts } from '../services/productService';

const RecommendationSection = ({ title, limit = 6 }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showSuccess, showError } = useToast();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRecommendations();
  }, [user?._id, limit]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get recommendations with full product details
      // For logged-in users: try personalized first, fallback to popular
      // For non-logged-in users: show popular recommendations
      const userId = user?._id || '';
      const requestedLimit = limit + 2;
      
      console.log(`📊 Loading recommendations for ${userId ? 'user: ' + userId : 'anonymous user'}`);
      const products = await getRecommendationsWithDetails(userId, requestedLimit, true);

      if (products.length === 0) {
        setRecommendations([]);
        setLoading(false);
        return;
      }

      // Get total number of active products available to compare
      let totalProducts = 0;
      try {
        const allProductsResponse = await getProducts({
          status: 'active',
          limit: 1000, // Get a large number to count all products
        });
        totalProducts = allProductsResponse.items?.length || 0;
      } catch (err) {
        console.warn('Failed to get total products count:', err);
        // If we can't get total count, just use the limit
      }

      // Calculate proper recommendation limit
      let finalLimit = limit;
      
      if (totalProducts > 0 && products.length > 0) {
        const recommendationCount = products.length;
        
        // Check if number of recommendations equals or is very close to total products
        // This means the recommendation system is returning most/all products, which isn't meaningful
        const threshold = 0.85; // 85% threshold
        if (recommendationCount >= totalProducts * threshold || recommendationCount === totalProducts) {
          // If recommendations cover most/all products, reduce to show proper ratio
          // Show approximately 30-35% of total products, but always at least 3 and at most 6
          const ratioLimit = Math.ceil(totalProducts * 0.33);
          finalLimit = Math.max(3, Math.min(6, ratioLimit));
        } else {
          // Normal case: recommendations are a subset of products (good!)
          // Use the specified limit (6) or available recommendations, whichever is less
          finalLimit = Math.min(limit, recommendationCount);
        }
      } else {
        // If we can't get total count or no products, just use the limit or available recommendations
        finalLimit = Math.min(limit, products.length);
      }

      // Ensure finalLimit is at least 1 if we have products
      if (products.length > 0 && finalLimit < 1) {
        finalLimit = 1;
      }

      // Limit products to final calculated limit
      const limitedProducts = products.slice(0, finalLimit);

      // Only set if we have actual recommendations
      if (limitedProducts.length > 0) {
        setRecommendations(limitedProducts);
      } else {
        setRecommendations([]);
      }
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      setError('Failed to load recommendations');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId, quantity) => {
    try {
      await addToCart(productId, quantity);
      showSuccess('Product added to cart successfully! 🛒');
    } catch (err) {
      console.error('Error adding to cart:', err);
      showError(err.message || 'Failed to add item to cart');
    }
  };

  const handleBuyNow = async (productId, quantity) => {
    if (!user || !user._id) {
      navigate('/login');
      return;
    }

    try {
      // First add to cart
      await addToCart(productId, quantity);
      showSuccess('Product added! Redirecting to checkout...');
      
      // Navigate to checkout page
      setTimeout(() => {
        navigate('/checkout');
      }, 500);
    } catch (err) {
      console.error('Error in buy now:', err);
      showError(err.message || 'Failed to process purchase');
    }
  };

  // Show section for all users (including anonymous with popular recommendations)
  // But don't show if loading failed with error and no recommendations
  if (!loading && error && recommendations.length === 0) {
    return null;
  }

  if (loading) {
    // Don't show anything while loading
    return null;
  }

  if (error || recommendations.length === 0) {
    // Don't show section if no recommendations
    return null;
  }

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-0 shadow-xl overflow-hidden relative hover:shadow-2xl transition-shadow duration-300 rounded-2xl">
        <CardContent className="p-4 sm:p-6 md:p-8 relative z-10">
          <div className="flex items-center justify-between mb-4 sm:mb-6 flex-wrap gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <Sparkles className="h-5 w-5 sm:h-7 sm:w-7 text-amber-600" />
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-serif text-gray-800 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  {title || (user && user._id ? 'Recommended for You' : 'Popular Products')}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">
                  {user && user._id 
                    ? 'Featured products based on your preferences' 
                    : 'Trending products loved by customers'}
                </p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="text-amber-600 hover:bg-amber-100 transition-colors text-sm sm:text-base rounded-xl" 
              onClick={() => navigate('/products')}
            >
              View All →
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
            {recommendations.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                user={user}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                isRecommended={product.isRecommended || product.recommendationType === 'personalized'}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RecommendationSection;

