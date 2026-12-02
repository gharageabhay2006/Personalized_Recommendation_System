import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '../components/NavigationBar';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Loader2, Sparkles, ShoppingBag, Filter, X, Search, SlidersHorizontal, TrendingUp, Star, Package, ShoppingCart, FileText, Clock, ArrowRight, UserCircle, Settings } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import RecommendationSection from '../components/RecommendationSection';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { usePopularProducts } from '../contexts/PopularProductsContext';
import { getProducts, getPrimaryImage } from '../services/productService';
import { getOrderHistory } from '../services/orderService';
import { formatPriceDisplay } from '../utils/currency';
import { format } from 'date-fns';
import { API_BASE_URL } from '../config/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, cartItems, totalAmount: cartTotal } = useCart();
  const { showSuccess, showError } = useToast();

  // Get popular products
  const popularProductsContext = usePopularProducts();
  const top5ProductIds = popularProductsContext?.top5ProductIds || new Set();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('default');
  const [showTopProductsOnly, setShowTopProductsOnly] = useState(false);
  const [categories, setCategories] = useState([]);

  // User dashboard data states
  const [orderHistory, setOrderHistory] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [userStats, setUserStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    pendingOrders: 0,
    lastOrderDate: null,
  });

  useEffect(() => {
    loadProducts();
    if (user && user._id) {
      loadUserDashboardData();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedCategory, priceRange, sortBy, showTopProductsOnly, allProducts]);

  useEffect(() => {
    calculateUserStats();
  }, [orderHistory]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      // Fetch all available products for better scrolling experience
      const response = await getProducts({
        status: 'active',
        limit: 1000, // Get all products
      });
      const fetchedProducts = response.items || [];
      setAllProducts(fetchedProducts);

      // Extract unique categories
      const uniqueCategories = [...new Set(fetchedProducts.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories.sort());

      // Initial filter application
      applyFiltersToProducts(fetchedProducts);
      // Refresh popular ranks to reflect any admin-side rank changes/deletions
      try {
        popularProductsContext?.refreshPopularProducts?.();
      } catch (e) {
        // no-op
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError(err.message || 'Failed to load products');
      setAllProducts([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersToProducts = (productList) => {
    let filtered = [...productList];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query) ||
        (p.tags && Array.isArray(p.tags) && p.tags.some(tag => tag.toLowerCase().includes(query)))
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Price range filter
    if (priceRange.min !== '') {
      const min = parseFloat(priceRange.min);
      if (!isNaN(min)) {
        filtered = filtered.filter(p => (p.price || 0) >= min);
      }
    }
    if (priceRange.max !== '') {
      const max = parseFloat(priceRange.max);
      if (!isNaN(max)) {
        filtered = filtered.filter(p => (p.price || 0) <= max);
      }
    }

    // Top products filter
    if (showTopProductsOnly) {
      filtered = filtered.filter(p => top5ProductIds.has(p._id));
    }

    // Sort
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'name-asc':
        filtered.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'name-desc':
        filtered.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
        break;
      default:
        // Keep original order
        break;
    }

    setProducts(filtered);
  };

  const applyFilters = () => {
    applyFiltersToProducts(allProducts);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setSortBy('default');
    setShowTopProductsOnly(false);
  };

  const hasActiveFilters = searchQuery || selectedCategory || priceRange.min || priceRange.max || sortBy !== 'default' || showTopProductsOnly;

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

  // Load user dashboard data (orders, stats)
  const loadUserDashboardData = async () => {
    if (!user || !user._id) return;

    try {
      setLoadingOrders(true);
      const response = await getOrderHistory(user._id, { limit: 50, skip: 0 });
      const orders = response.items || [];
      setOrderHistory(orders);
    } catch (err) {
      console.error('Error loading order history:', err);
      setOrderHistory([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Calculate user statistics from order history
  const calculateUserStats = () => {
    if (!orderHistory || orderHistory.length === 0) {
      setUserStats({
        totalOrders: 0,
        totalSpent: 0,
        pendingOrders: 0,
        lastOrderDate: null,
      });
      return;
    }

    const acceptedOrders = orderHistory.filter(o => o.status === 'Accepted');
    const totalSpent = acceptedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const pendingOrders = orderHistory.filter(o =>
      o.status === 'Pending' || o.status === 'Paid'
    ).length;

    const orderDates = orderHistory
      .map(o => new Date(o.created_at))
      .sort((a, b) => b - a);
    const lastOrderDate = orderDates.length > 0 ? orderDates[0] : null;

    setUserStats({
      totalOrders: orderHistory.length,
      totalSpent,
      pendingOrders,
      lastOrderDate,
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'Paid': 'bg-blue-100 text-blue-800 border-blue-300',
      'Accepted': 'bg-green-100 text-green-800 border-green-300',
      'Denied': 'bg-red-100 text-red-800 border-red-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getShortOrderId = (orderId) => {
    return orderId ? orderId.slice(-8).toUpperCase() : 'N/A';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return 'N/A';
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);

      if (diffInSeconds < 60) return 'Just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
      if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
      return format(date, 'MMM dd, yyyy');
    } catch {
      return 'N/A';
    }
  };

  const getOrderDisplayName = (order) => {
    // Check if order has items array
    if (!order) {
      return 'Order';
    }

    // Try different possible field names for items
    const items = order.items || order.order_items || [];

    if (items.length === 0) {
      // If no items, try to get from total_items or return generic
      const itemCount = order.total_items || 0;
      if (itemCount > 0) {
        return `${itemCount} item${itemCount !== 1 ? 's' : ''}`;
      }
      return 'Order';
    }

    const itemCount = items.length;
    const firstItem = items[0];
    const productName = firstItem.product_name || firstItem.name || firstItem.product?.name || 'Product';

    if (itemCount === 1) {
      return productName;
    } else if (itemCount === 2) {
      const secondItem = items[1];
      const secondName = secondItem.product_name || secondItem.name || secondItem.product?.name || 'Product';
      return `${productName} & ${secondName}`;
    } else {
      return `${productName} + ${itemCount - 1} more`;
    }
  };

  const getPaymentMethodDisplay = (paymentType) => {
    const methods = {
      'COD': 'Cash on Delivery',
      'ONLINE': 'Online Payment',
      'WHATSAPP': 'WhatsApp Payment',
    };
    return methods[paymentType] || paymentType || 'N/A';
  };

  // Get recent orders (last 3)
  const recentOrders = orderHistory.slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <NavigationBar />

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
        <Card className="bg-gradient-to-r from-blue-100 via-indigo-100 to-purple-100 border-0 shadow-lg rounded-2xl">
          <CardContent className="p-4 sm:p-6 md:p-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-blue-700 mb-2">
              {user ? `Welcome back, ${user.name}! 👋` : 'Welcome to Cake Stalk! 👋'}
            </h1>
            <p className="text-blue-600 text-sm sm:text-base">Indulge in today's sweet selections</p>
          </CardContent>
        </Card>

        {/* Promotional Banner Section - Featured Products */}
        {allProducts.length > 0 && (
          <Card className="bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 border-0 shadow-2xl rounded-2xl overflow-hidden relative">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center text-white">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
                    Fresh Baked Delights
                  </h2>
                  <p className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 opacity-90">
                    From ₹{allProducts.length > 0 ? Math.min(...allProducts.filter(p => p.price && p.price > 0).map(p => p.price)).toFixed(0) || '299' : '299'}
                  </p>
                  <p className="text-sm sm:text-base mb-6 opacity-80">
                    Handcrafted with love, delivered fresh to your doorstep
                  </p>
                  <Button
                    onClick={() => navigate('/products')}
                    className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-semibold rounded-xl px-6 py-3 w-fit transition-all shadow-lg hover:shadow-xl"
                  >
                    Shop Now
                  </Button>
                </div>
                <div className="relative h-48 sm:h-64 md:h-80 bg-white/10 flex items-center justify-center overflow-hidden rounded-r-2xl">
                  {allProducts.slice(0, 3).map((product, idx) => {
                    const primaryImage = getPrimaryImage(product, API_BASE_URL);
                    return (
                      <div
                        key={product._id || idx}
                        className="absolute"
                        style={{
                          transform: `translate(${idx * 20 - 20}px, ${idx * 15 - 15}px) rotate(${idx * 5 - 5}deg)`,
                          zIndex: idx + 1,
                        }}
                      >
                        <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-white rounded-2xl shadow-2xl p-2 sm:p-3">
                          {primaryImage ? (
                            <img
                              src={primaryImage}
                              alt={product.name}
                              className="w-full h-full object-contain rounded-xl"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl">
                              {product.category === 'cakes' ? '🎂' :
                                product.category === 'cupcakes' ? '🧁' :
                                  product.category === 'pastries' ? '🥐' :
                                    product.category === 'macarons' ? '🍪' : '🍰'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}


        {/* User Dashboard Stats & Widgets - Only for logged-in users */}
        {user && user._id && (
          <>
            {/* Quick Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs sm:text-sm font-medium mb-1">Total Orders</p>
                      <p className="text-2xl sm:text-3xl font-bold text-blue-600">{userStats.totalOrders}</p>
                    </div>
                    <Package className="h-8 w-8 sm:h-10 sm:w-10 text-blue-600 opacity-70" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs sm:text-sm font-medium mb-1">Total Spent</p>
                      <p className="text-2xl sm:text-3xl font-bold text-emerald-600">{formatPriceDisplay(userStats.totalSpent)}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 sm:h-10 sm:w-10 text-emerald-600 opacity-70" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-0 shadow-lg rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs sm:text-sm font-medium mb-1">Cart Items</p>
                      <p className="text-2xl sm:text-3xl font-bold text-amber-600">{cartItems.length}</p>
                    </div>
                    <ShoppingCart className="h-8 w-8 sm:h-10 sm:w-10 text-amber-600 opacity-70" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-lg rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-xs sm:text-sm font-medium mb-1">Pending Orders</p>
                      <p className="text-2xl sm:text-3xl font-bold text-purple-600">{userStats.pendingOrders}</p>
                    </div>
                    <Clock className="h-8 w-8 sm:h-10 sm:w-10 text-purple-600 opacity-70" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders & Cart Summary Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Orders Preview */}
              <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border-0 shadow-lg rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-800 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-rose-600" />
                      Recent Orders
                    </h3>
                    {orderHistory.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate('/orders')}
                        className="text-rose-600 hover:bg-rose-100 text-xs sm:text-sm"
                      >
                        View All <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                      </Button>
                    )}
                  </div>

                  {loadingOrders ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-rose-600" />
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-600 text-sm mb-2">No orders yet</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/products')}
                        className="text-xs"
                      >
                        Start Shopping
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentOrders.map((order) => (
                        <div
                          key={order._id}
                          className="bg-white rounded-xl p-4 sm:p-5 border border-rose-100 hover:shadow-lg transition-all cursor-pointer"
                          onClick={() => navigate('/orders')}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <Badge className={`text-xs rounded-full ${getStatusColor(order.status)}`}>
                                  {order.status}
                                </Badge>
                                <span className="text-xs text-gray-500">
                                  {formatTimeAgo(order.created_at)}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm sm:text-base text-gray-800 mb-1 line-clamp-2">
                                {getOrderDisplayName(order)}
                              </h4>
                              <div className="flex items-center gap-3 text-xs text-gray-600 mt-2 flex-wrap">
                                <span className="flex items-center gap-1">
                                  <Package className="h-3 w-3" />
                                  {order.total_items || (order.items || order.order_items || []).length || 0} item{(order.total_items || (order.items || order.order_items || []).length || 0) !== 1 ? 's' : ''}
                                </span>
                                {order.payment_type && (
                                  <span className="flex items-center gap-1">
                                    <span>•</span>
                                    {getPaymentMethodDisplay(order.payment_type)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="ml-3 text-right flex-shrink-0">
                              <span className="font-bold text-rose-600 text-base sm:text-lg block">
                                {formatPriceDisplay(order.total_amount)}
                              </span>
                              <span className="text-xs text-gray-500 mt-1 block">
                                Order #{getShortOrderId(order._id)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Cart Summary Widget */}
              {cartItems.length > 0 ? (
                <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg rounded-2xl">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-800 flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-emerald-600" />
                        Your Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
                      </h3>
                    </div>

                    <div className="space-y-2 mb-4">
                      {cartItems.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white rounded-xl p-2 sm:p-3 border border-emerald-100">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-gray-800 truncate">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <span className="font-semibold text-emerald-600 text-sm">
                            {formatPriceDisplay(item.subtotal)}
                          </span>
                        </div>
                      ))}
                      {cartItems.length > 3 && (
                        <p className="text-xs text-gray-600 text-center">
                          +{cartItems.length - 3} more item{cartItems.length - 3 !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-emerald-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-gray-800">Total:</span>
                        <span className="font-bold text-lg text-emerald-600">
                          {formatPriceDisplay(cartTotal)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate('/cart')}
                          className="flex-1 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                        >
                          View Cart
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => navigate('/checkout')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        >
                          Checkout
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gradient-to-br from-gray-50 to-slate-50 border-0 shadow-lg rounded-2xl">
                  <CardContent className="p-4 sm:p-6">
                    <div className="text-center py-8">
                      <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-600 text-sm mb-4">Your cart is empty</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/products')}
                        className="text-xs"
                      >
                        Browse Products
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Quick Actions Panel */}
            <Card className="bg-gradient-to-br from-violet-50 to-purple-50 border-0 shadow-lg rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Settings className="h-5 w-5 text-violet-600" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  <Button
                    variant="outline"
                    className="flex flex-col items-center gap-2 h-auto py-4 border-violet-200 hover:bg-violet-100 rounded-xl"
                    onClick={() => navigate('/cart')}
                  >
                    <ShoppingCart className="h-6 w-6 text-violet-600" />
                    <span className="text-xs sm:text-sm font-medium">Cart</span>
                    {cartItems.length > 0 && (
                      <Badge className="bg-violet-600 text-white text-xs rounded-full">
                        {cartItems.length}
                      </Badge>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex flex-col items-center gap-2 h-auto py-4 border-violet-200 hover:bg-violet-100 rounded-xl"
                    onClick={() => navigate('/orders')}
                  >
                    <Package className="h-6 w-6 text-violet-600" />
                    <span className="text-xs sm:text-sm font-medium">Orders</span>
                    {userStats.pendingOrders > 0 && (
                      <Badge className="bg-violet-600 text-white text-xs rounded-full">
                        {userStats.pendingOrders}
                      </Badge>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex flex-col items-center gap-2 h-auto py-4 border-violet-200 hover:bg-violet-100 rounded-xl"
                    onClick={() => navigate('/products')}
                  >
                    <ShoppingBag className="h-6 w-6 text-violet-600" />
                    <span className="text-xs sm:text-sm font-medium">Products</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="flex flex-col items-center gap-2 h-auto py-4 border-violet-200 hover:bg-violet-100 rounded-xl"
                    onClick={() => navigate('/profile')}
                  >
                    <UserCircle className="h-6 w-6 text-violet-600" />
                    <span className="text-xs sm:text-sm font-medium">Profile</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Recommended Products Section - At Top, Shows personalized for logged-in users, popular for others */}
        <RecommendationSection
          title={user && user._id ? "Recommended for You" : "Popular Products"}
          limit={6}
        />

        <div className="space-y-6">
          <Card className="bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border-0 shadow-xl overflow-hidden relative rounded-2xl">
            <CardContent className="p-4 sm:p-6 md:p-8 relative z-10">
              <div className="flex items-center justify-between mb-4 sm:mb-6 flex-wrap gap-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <ShoppingBag className="h-5 w-5 sm:h-7 sm:w-7 text-emerald-600" />
                  <div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-serif text-gray-800 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      Featured Products
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 font-medium">✨ Browse our complete collection</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    className="text-emerald-600 hover:bg-emerald-100 transition-colors flex items-center gap-2 text-xs sm:text-sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <SlidersHorizontal className="h-3 w-3 sm:h-4 sm:w-4" />
                    Filters
                    {hasActiveFilters && (
                      <span className="bg-emerald-500 text-white rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs">
                        {[
                          searchQuery && 1,
                          selectedCategory && 1,
                          (priceRange.min || priceRange.max) && 1,
                          sortBy !== 'default' && 1,
                          showTopProductsOnly && 1
                        ].filter(Boolean).length}
                      </span>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-emerald-600 hover:bg-emerald-100 transition-colors text-xs sm:text-sm"
                    onClick={() => navigate('/products')}
                  >
                    View All →
                  </Button>
                </div>
              </div>

              {/* Advanced Filter Panel */}
              {showFilters && (
                <Card className="mb-4 sm:mb-6 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 rounded-2xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                        <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Filter & Sort Products</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasActiveFilters && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="text-xs text-gray-600 hover:text-emerald-600"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Clear All
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowFilters(false)}
                        >
                          <X className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Search */}
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Search products..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 text-sm"
                        />
                      </div>

                      {/* Category Filter */}
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>

                      {/* Price Range */}
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          placeholder="Min ₹"
                          value={priceRange.min}
                          onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                          className="w-full"
                        />
                        <Input
                          type="number"
                          placeholder="Max ₹"
                          value={priceRange.max}
                          onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                          className="w-full"
                        />
                      </div>

                      {/* Sort By */}
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                      >
                        <option value="default">Default</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="name-asc">Name: A to Z</option>
                        <option value="name-desc">Name: Z to A</option>
                      </select>
                    </div>

                    {/* Top Products Toggle */}
                    <div className="mt-4 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="topProducts"
                        checked={showTopProductsOnly}
                        onChange={(e) => setShowTopProductsOnly(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <label htmlFor="topProducts" className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 cursor-pointer">
                        <Star className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500 fill-amber-500" />
                        <span>Show Top 5 Products Only</span>
                        <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-amber-600" />
                      </label>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Inspirational Quotes */}
              <div className="mb-4 sm:mb-6 p-4 sm:p-6 bg-gradient-to-br from-white/80 to-amber-50/60 backdrop-blur-sm rounded-2xl border-2 border-amber-200/50 shadow-lg">
                <div className="flex items-center justify-center gap-2 mb-2 sm:mb-3">
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
                  <ShoppingBag className="h-3 w-3 sm:h-4 sm:w-4 text-emerald-400" />
                </div>
                <p className="text-gray-700 italic text-center font-serif text-sm sm:text-base md:text-lg leading-relaxed">
                  <span className="text-2xl sm:text-3xl md:text-4xl text-amber-400 leading-none align-middle">"</span>
                  <span className="mx-1 sm:mx-2 align-middle">Life is uncertain. Eat dessert first.</span>
                  <br className="hidden sm:block" />
                  <span className="mx-1 sm:mx-2 align-middle">Every bite is a celebration, every moment is sweet...</span>
                  <span className="text-2xl sm:text-3xl md:text-4xl text-amber-400 leading-none align-middle">"</span>
                </p>
                <div className="flex items-center justify-center gap-2 mt-2 sm:mt-3">
                  <div className="h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent flex-1 max-w-32"></div>
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-amber-400" />
                  <div className="h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent flex-1 max-w-32"></div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex justify-center items-center py-20">
                  <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
                </div>
              ) : products.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <p className="text-gray-600 text-lg">No products available at the moment</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-gray-600 font-medium">
                      Showing <span className="font-bold text-rose-600">{products.length}</span> of <span className="font-bold">{allProducts.length}</span> product{products.length !== 1 ? 's' : ''}
                      {hasActiveFilters && (
                        <span className="ml-2 text-sm text-gray-500">(filtered)</span>
                      )}
                    </p>
                    {hasActiveFilters && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="text-xs text-gray-600 hover:text-rose-600"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Clear Filters
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
                    {products.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        user={user}
                        onAddToCart={handleAddToCart}
                        onBuyNow={handleBuyNow}
                      />
                    ))}
                  </div>

                  {/* Additional Quote at Bottom */}
                  {products.length > 0 && (
                    <div className="mt-6 sm:mt-8 p-4 sm:p-5 bg-gradient-to-r from-violet-50/80 to-purple-50/80 rounded-2xl border border-violet-200/50 shadow-md">
                      <p className="text-gray-600 italic text-center font-serif text-sm sm:text-base">
                        <span className="text-xl sm:text-2xl text-violet-400">"</span>
                        <span className="mx-1 sm:mx-2">Indulge in our handcrafted collection. From decadent cakes to delightful pastries,</span>
                        <span className="mx-1 sm:mx-2 font-semibold text-violet-700">every treat is made with love and the finest ingredients.</span>
                        <span className="text-xl sm:text-2xl text-violet-400">"</span>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
