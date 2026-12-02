import React, { useState, useEffect } from 'react';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Search, Loader2 } from 'lucide-react';
import CustomAccordion from '../components/CustomAccordion';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';
import { getProducts } from '../services/productService';
import { trackInteraction } from '../services/recommendationService';

const Products = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showSuccess, showError } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expandedFilter, setExpandedFilter] = useState(null);

  useEffect(() => {
    loadProducts();
  }, [selectedCategory, searchQuery]);

  // Track that user viewed products page
  useEffect(() => {
    if (user?._id) {
      // Track general view of products page (no specific product)
      // This helps the recommendation system understand user browsing behavior
      trackInteraction(user._id, '', 'view').catch(() => {
        // Silently fail
      });
    }
  }, [user?._id]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        status: 'active',
        limit: 100,
      };
      
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      
      if (searchQuery.trim()) {
        params.q = searchQuery.trim();
      }

      const response = await getProducts(params);
      setProducts(response.items || []);
    } catch (err) {
      console.error('Error loading products:', err);
      setError(err.message || 'Failed to load products');
      setProducts([]);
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

  const categories = [
    'cakes', 
    'cupcakes', 
    'pastries', 
    'macarons', 
    'beverages',
    'desserts',
    'cookies',
    'brownies',
    'cheesecakes',
    'truffles',
    'fusion cakes',
    'indian desserts',
    'customised cakes',
    'mini indulgences',
    'chocolate cakes',
    'fruit-inspired',
    'classic favourites'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <NavigationBar />
      
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <div className="flex flex-col md:flex-row gap-4 sm:gap-6 md:gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-80 space-y-4">
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-slate-700">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input 
                    placeholder="Search products..." 
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <CustomAccordion 
                    title="Category" 
                    value="category"
                    expandedFilter={expandedFilter}
                    onToggle={setExpandedFilter}
                  >
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="category"
                          className="rounded"
                          checked={selectedCategory === ''}
                          onChange={() => setSelectedCategory('')}
                        />
                        <span className="text-sm">All Categories</span>
                      </label>
                      {categories.map(cat => (
                        <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                          <input 
                            type="radio" 
                            name="category"
                            className="rounded"
                            checked={selectedCategory === cat}
                            onChange={() => setSelectedCategory(cat)}
                          />
                          <span className="text-sm capitalize">{cat}</span>
                        </label>
                      ))}
                    </div>
                  </CustomAccordion>
                </div>
              </CardContent>
            </Card>
          </aside>
          
          {/* Products Grid */}
          <div className="flex-1">
            <div className="mb-4 sm:mb-6">
              <h1 className="text-2xl sm:text-3xl font-serif text-gray-800 mb-2">Our Collection</h1>
              <p className="text-gray-600 text-sm sm:text-base">
                {loading ? 'Loading products...' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-md mb-4 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex justify-center items-center py-12 sm:py-20">
                <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-slate-600" />
              </div>
            ) : products.length === 0 ? (
              <Card>
                <CardContent className="p-8 sm:p-12 text-center">
                  <p className="text-gray-600 text-base sm:text-lg">No products found</p>
                  <p className="text-gray-400 text-xs sm:text-sm mt-2">Try adjusting your filters or search query</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 md:gap-6">
                {products.map(product => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    user={user}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
