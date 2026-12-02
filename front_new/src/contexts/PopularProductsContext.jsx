import React, { createContext, useContext, useState, useEffect } from 'react';
import { getPopularRecommendations } from '../services/recommendationService';
import { getProductById } from '../services/productService';

const PopularProductsContext = createContext();

export const PopularProductsProvider = ({ children }) => {
  const [popularProductIds, setPopularProductIds] = useState(new Set());
  const [top5ProductIds, setTop5ProductIds] = useState(new Set());
  const [productIdToRank, setProductIdToRank] = useState({}); // Stable rank mapping
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPopularProducts();
  }, []);

  // Refresh ranks when the tab becomes visible again (e.g., after admin updates)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadPopularProducts();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const loadPopularProducts = async () => {
    try {
      setLoading(true);
      // Fetch top 5 popular products
      const recommendations = await getPopularRecommendations(5);
      
      if (recommendations && recommendations.length > 0) {
        // Extract product IDs - handle both product_id and _id field names
        const productIds = recommendations
          .map(rec => {
            // Handle different response formats
            const productId = rec.product_id || rec._id;
            return productId;
          })
          .filter(Boolean);

        // Validate that products still exist (admin may have deleted/hidden some)
        const validatedIds = [];
        for (const id of productIds) {
          try {
            const product = await getProductById(id);
            if (product && product.status !== 'hidden') {
              validatedIds.push(id);
            }
          } catch {
            // Skip missing products
          }
        }

        // Build a stable contiguous id -> rank map (1-based) after validation
        const rankMap = {};
        validatedIds.forEach((id, index) => {
          if (id && rankMap[id] === undefined) {
            rankMap[id] = index + 1;
          }
        });

        const top5Set = new Set(validatedIds);
        const top3Set = new Set(validatedIds.slice(0, 3));
        
        setTop5ProductIds(top5Set);
        setPopularProductIds(top3Set);
        setProductIdToRank(rankMap);
        
        console.log(`✅ Loaded ${productIds.length} popular products for badges`);
      } else {
        console.log('⚠️ No popular products found');
        setProductIdToRank({});
      }
    } catch (error) {
      console.error('❌ Failed to load popular products:', error);
      // Set empty sets on error
      setTop5ProductIds(new Set());
      setPopularProductIds(new Set());
      setProductIdToRank({});
    } finally {
      setLoading(false);
    }
  };

  const getProductRank = (productId) => {
    if (!productId) return null;
    const rank = productIdToRank[productId];
    return typeof rank === 'number' ? rank : null;
  };

  const isTop3 = (productId) => {
    return productId && popularProductIds.has(productId);
  };

  const isTop5 = (productId) => {
    return productId && top5ProductIds.has(productId);
  };

  return (
    <PopularProductsContext.Provider
      value={{
        popularProductIds,
        top5ProductIds,
        getProductRank,
        isTop3,
        isTop5,
        loading,
        refreshPopularProducts: loadPopularProducts,
      }}
    >
      {children}
    </PopularProductsContext.Provider>
  );
};

export const usePopularProducts = () => {
  const context = useContext(PopularProductsContext);
  // Return context if available, otherwise return safe defaults
  if (!context) {
    return {
      popularProductIds: new Set(),
      top5ProductIds: new Set(),
      getProductRank: () => null,
      isTop3: () => false,
      isTop5: () => false,
      loading: false,
      refreshPopularProducts: () => {},
    };
  }
  return context;
};

